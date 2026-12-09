import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getAssetRiskAssessment, resolveRequiredReviewOffices } from '@/lib/risk'
import { AssetData } from '@/types'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const ministryId = searchParams.get('ministryId') || 'min-kmm'

    const rows = await sql`
      SELECT 
        id, ministry_id as "ministryId", asset_id as "assetId", asset_name as "assetName",
        category, subcategory, agency, unit, requester_name as "requesterName",
        requester_role as "requesterRole", requester_skill as "requesterSkill",
        reviewer_name as "reviewerName", stage, current_step as "currentStep",
        total_steps as "totalSteps", status, priority, submitted_date as "submittedDate",
        submitted_time as "submittedTime", feedback_notes as "feedbackNotes",
        history, documents, rights_type as "rightsType", territory, term,
        exclusivity, licence_type as "licenceType", royalty_terms as "royaltyTerms",
        description, governance_score as "governanceScore",
        governance_checks as "governanceChecks",
        COALESCE(required_offices, '[]'::jsonb) as "requiredOffices",
        created_at as "createdAt", updated_at as "updatedAt"
      FROM approvals
      WHERE ministry_id = ${ministryId}
      ORDER BY created_at DESC
    `

    const approvals = rows.map((r: any) => ({
      ...r,
      documents: Array.isArray(r.documents) ? r.documents : (typeof r.documents === 'string' ? JSON.parse(r.documents) : []),
      history: Array.isArray(r.history) ? r.history : (typeof r.history === 'string' ? JSON.parse(r.history) : []),
      governanceChecks: typeof r.governanceChecks === 'object' && r.governanceChecks !== null ? r.governanceChecks : (typeof r.governanceChecks === 'string' ? JSON.parse(r.governanceChecks) : {}),
      requiredOffices: Array.isArray(r.requiredOffices) ? r.requiredOffices : (typeof r.requiredOffices === 'string' ? JSON.parse(r.requiredOffices) : []),
    }))

    return NextResponse.json({ success: true, count: approvals.length, approvals })
  } catch (error: any) {
    console.error('Error fetching approvals:', error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch approvals' }, { status: 500 })
  }
}

// Update approval status, feedback, stage, reviewer, or documents
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      id,
      status,
      feedbackNotes,
      stage,
      reviewerName,
      currentStep,
      documents,
      history,
      governanceScore,
      governanceChecks,
      requiredOffices,
    } = body

    if (!id) {
      return NextResponse.json({ error: 'Approval ID is required' }, { status: 400 })
    }

    const docsJson = documents !== undefined ? JSON.stringify(documents) : null
    const historyJson = history !== undefined ? JSON.stringify(history) : null
    const checksJson = governanceChecks !== undefined ? JSON.stringify(governanceChecks) : null
    const officesJson = requiredOffices !== undefined ? JSON.stringify(requiredOffices) : null

    await sql`
      UPDATE approvals
      SET
        status = COALESCE(${status ?? null}, status),
        feedback_notes = COALESCE(${feedbackNotes ?? null}, feedback_notes),
        stage = COALESCE(${stage ?? null}, stage),
        reviewer_name = COALESCE(${reviewerName ?? null}, reviewer_name),
        current_step = COALESCE(${currentStep ?? null}, current_step),
        governance_score = COALESCE(${governanceScore ?? null}, governance_score),
        documents = CASE WHEN ${docsJson}::jsonb IS NOT NULL THEN ${docsJson}::jsonb ELSE documents END,
        history = CASE WHEN ${historyJson}::jsonb IS NOT NULL THEN ${historyJson}::jsonb ELSE history END,
        governance_checks = CASE WHEN ${checksJson}::jsonb IS NOT NULL THEN ${checksJson}::jsonb ELSE governance_checks END,
        required_offices = CASE WHEN ${officesJson}::jsonb IS NOT NULL THEN ${officesJson}::jsonb ELSE required_offices END,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `

    const appRows = await sql`
      SELECT asset_id, asset_name, agency, ministry_id, total_steps, current_step, required_offices
      FROM approvals WHERE id = ${id} LIMIT 1
    `
    const targetApp = appRows[0]

    // Promote asset to Approved only when all required office steps are cleared
    const allOfficesCleared =
      !Array.isArray(requiredOffices) ||
      requiredOffices.length === 0 ||
      requiredOffices.every((o: any) => o.status === 'Approved' || o.status === 'Cleared')

    if (status === 'Approved' && allOfficesCleared && targetApp?.asset_id) {
      await sql`
        UPDATE assets
        SET status = 'Approved', review_status = 'Approved', updated_at = CURRENT_TIMESTAMP
        WHERE id = ${targetApp.asset_id}
      `
    } else if (status === 'Needs Feedback' && targetApp?.asset_id) {
      await sql`
        UPDATE assets
        SET status = 'Requires Attention', review_status = 'Requires Attention', updated_at = CURRENT_TIMESTAMP
        WHERE id = ${targetApp.asset_id}
      `
    }

    if (status && targetApp) {
      const actId = `act-${Date.now().toString().slice(-6)}`
      await sql`
        INSERT INTO activities (
          id, ministry_id, title, subtitle, time, user_name, agency, unit,
          type, color, icon_type, timestamp, asset_id, asset_name, action_type, details
        ) VALUES (
          ${actId}, ${targetApp.ministry_id || 'min-kmm'},
          ${`Approval ${status}: ${targetApp.asset_name}`},
          ${feedbackNotes || stage || `Updated by ${reviewerName || 'Reviewer'}`},
          'Just now', ${reviewerName || 'Portal Reviewer'}, ${targetApp.agency || 'Lovetoons'},
          ${targetApp.agency || 'Lovetoons'}, 'APPROVAL', 'bg-blue-100 text-blue-700', 'shield',
          ${Date.now()}, ${targetApp.asset_id}, ${targetApp.asset_name}, 'APPROVAL',
          ${`Approval ${id} set to ${status} (${stage || 'Review updated'}).`}
        )
      `.catch(() => {})
    }

    return NextResponse.json({ success: true, message: 'Approval record updated successfully' })
  } catch (error: any) {
    console.error('Error updating approval:', error)
    return NextResponse.json({ error: error?.message || 'Failed to update approval' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      assetId,
      assetName,
      category = 'Animated TV Series',
      subcategory = 'Pre-school Scriptural Series',
      agency = 'Lovetoons',
      unit = 'Lovetoons',
      requesterName = 'Lovetoons Creative Team',
      requesterRole = 'Lead Producer',
      requesterSkill = 'video_editor',
      reviewerName = 'Faith Daniel',
      stage = 'Awaiting Representative Clearance & Documentation',
      currentStep = 1,
      totalSteps = 3,
      priority = 'High',
      feedbackNotes = 'Submitted for review',
      ministryId = 'min-kmm',
      documents = [],
      rightsType = 'Worldwide Master Copyright',
      territory = 'Worldwide',
      term = '2026–2036',
      exclusivity = '100% Exclusive Ministry Ownership',
      licenceType = 'Proprietary Ministry License',
      royaltyTerms = '100% Ministry Retained',
      description = '',
      governanceScore = 0,
    } = body

    if (!assetId || !assetName) {
      return NextResponse.json({ error: 'Asset ID and Asset Name are required' }, { status: 400 })
    }

    const id = `app-${Date.now().toString().slice(-6)}`
    const submittedDate = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const submittedTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

    // Dynamically resolve required review offices from asset risk, IP tier, AI use, and minor consent
    let routedOffices: { office: string; reason: string; tone: string; status: string }[] = [
      { office: 'KMM Editorial & Ministry Office', reason: 'Doctrinal & Brand Alignment', tone: 'blue', status: 'Pending' },
    ]
    let resolvedPriority = priority
    let resolvedTotalSteps = totalSteps
    let resolvedStage = stage

    const assetRows = await sql`
      SELECT id, name, type, category, category_group as "categoryGroup", subcategory, agency,
             status, rights_holder as "rightsHolder", description, tags, attributes, contributors
      FROM assets WHERE id = ${assetId} LIMIT 1
    `
    if (assetRows.length > 0) {
      const raw = assetRows[0]
      const attrs = typeof raw.attributes === 'object' && raw.attributes !== null ? raw.attributes : {}
      const assetObj: AssetData = {
        ...raw,
        ...attrs,
        tags: Array.isArray(raw.tags) ? raw.tags : [],
        contributors: Array.isArray(raw.contributors) ? raw.contributors : [],
        createdDate: submittedDate,
        createdTime: submittedTime,
        rightsHolder: raw.rightsHolder || attrs.owner || '',
      } as AssetData
      const risk = getAssetRiskAssessment(assetObj)
      routedOffices = resolveRequiredReviewOffices(assetObj, risk).map((o) => ({ ...o, status: 'Pending' }))
      resolvedTotalSteps = Math.max(routedOffices.length, 1)
      resolvedStage = `Awaiting ${routedOffices[0].office} (${routedOffices.length} office${routedOffices.length > 1 ? 's' : ''} required)`
      if (risk.level === 'Critical') resolvedPriority = 'Urgent'
      else if (risk.level === 'High') resolvedPriority = 'High'
    }

    const docsJson = JSON.stringify(documents)
    const officesJson = JSON.stringify(routedOffices)
    const historyJson = JSON.stringify([
      {
        id: `h-${Date.now()}`,
        step: 1,
        title: 'Initial Submission',
        author: requesterName,
        date: submittedDate,
        time: submittedTime,
        status: 'Pending',
        feedback: `${feedbackNotes} | Routed to: ${routedOffices.map((o) => o.office).join(', ')}`,
      },
    ])

    await sql`
      INSERT INTO approvals (
        id, ministry_id, asset_id, asset_name, category, subcategory,
        agency, unit, requester_name, requester_role, requester_skill,
        reviewer_name, stage, current_step, total_steps, status, priority,
        submitted_date, submitted_time, feedback_notes, history, documents,
        rights_type, territory, term, exclusivity, licence_type,
        royalty_terms, description, governance_score, required_offices
      ) VALUES (
        ${id}, ${ministryId}, ${assetId}, ${assetName}, ${category}, ${subcategory},
        ${agency}, ${unit}, ${requesterName}, ${requesterRole}, ${requesterSkill},
        ${reviewerName}, ${resolvedStage}, ${currentStep}, ${resolvedTotalSteps}, 'Pending', ${resolvedPriority},
        ${submittedDate}, ${submittedTime}, ${feedbackNotes}, ${historyJson}::jsonb, ${docsJson}::jsonb,
        ${rightsType}, ${territory}, ${term}, ${exclusivity}, ${licenceType},
        ${royaltyTerms}, ${description}, ${governanceScore}, ${officesJson}::jsonb
      )
    `

    const actId = `act-${Date.now().toString().slice(-6)}`
    await sql`
      INSERT INTO activities (
        id, ministry_id, title, subtitle, time, user_name, agency, unit,
        type, color, icon_type, timestamp, asset_id, asset_name, action_type, details
      ) VALUES (
        ${actId}, ${ministryId},
        ${`Submitted for Review: ${assetName}`},
        ${`Routed to ${routedOffices.map((o) => o.office).join(', ')}`},
        'Just now', ${requesterName}, ${agency}, ${unit},
        'APPROVAL', 'bg-amber-100 text-amber-800', 'shield',
        ${Date.now()}, ${assetId}, ${assetName}, 'APPROVAL',
        ${`Approval ${id} created with ${routedOffices.length} required review office(s).`}
      )
    `.catch(() => {})

    return NextResponse.json({
      success: true,
      message: 'Approval request submitted and routed',
      id,
      requiredOffices: routedOffices,
      totalSteps: resolvedTotalSteps,
    })
  } catch (error: any) {
    console.error('Error creating approval:', error)
    return NextResponse.json({ error: error?.message || 'Failed to submit approval' }, { status: 500 })
  }
}
