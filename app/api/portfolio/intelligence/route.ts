import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { detectPortfolioAlerts, getAssetRiskAssessment } from '@/lib/risk'
import { ApprovalRequest, AssetData, RightsRecord } from '@/types'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const ministryId = searchParams.get('ministryId') || 'min-kmm'

    const [assetRows, rightsRows, approvalRows] = await Promise.all([
      sql`
        SELECT
          id, ministry_id as "ministryId", name, type, category,
          category_group as "categoryGroup", subcategory, agency, unit,
          creator_name as "creatorName", creator_role as "creatorRole",
          creator_skill as "creatorSkill", contributors, status,
          COALESCE(production_status, 'In Production') as "productionStatus",
          COALESCE(review_status, status, 'Pending') as "reviewStatus",
          created_date as "createdDate", created_time as "createdTime",
          thumb_type as "thumbType", poster_url as "posterUrl",
          rights_holder as "rightsHolder", description, tags, attributes
        FROM assets
        WHERE ministry_id = ${ministryId}
      `,
      sql`
        SELECT id, asset_id as "assetId", name, territory, status,
               governance_score as "governanceScore", documents, governance_checks as "governanceChecks"
        FROM rights_records
        WHERE ministry_id = ${ministryId}
      `,
      sql`
        SELECT id, asset_id as "assetId", asset_name as "assetName", status,
               priority, documents, governance_score as "governanceScore"
        FROM approvals
        WHERE ministry_id = ${ministryId}
      `,
    ])

    const assets: AssetData[] = assetRows.map((r: any) => {
      const attrs = typeof r.attributes === 'object' && r.attributes !== null ? r.attributes : {}
      return {
        ...r,
        ...attrs,
        tags: Array.isArray(r.tags) ? r.tags : [],
        contributors: Array.isArray(r.contributors) ? r.contributors : [],
        attributes: attrs,
      } as AssetData
    })

    const rightsRecords = rightsRows as unknown as RightsRecord[]
    const approvals = approvalRows as unknown as ApprovalRequest[]

    const alerts = detectPortfolioAlerts(assets, rightsRecords, approvals)

    const byStatus: Record<string, number> = {}
    const byCategory: Record<string, number> = {}
    const byIpTier: Record<string, number> = {}
    const byRiskTier: Record<string, number> = { Low: 0, Medium: 0, High: 0, Critical: 0 }
    const byProvenance: Record<string, number> = {}
    const protectionGapsByType: Record<string, number> = {
      missing_docs: 0,
      uncertain_ownership: 0,
      expiring_permission: 0,
      unauthorised_reuse: 0,
      potential_duplication: 0,
    }

    let commercialScoredCount = 0
    let commercialScoreSum = 0
    let reachDeclaredCount = 0

    for (const asset of assets) {
      byStatus[asset.status || 'Unknown'] = (byStatus[asset.status || 'Unknown'] || 0) + 1
      byCategory[asset.category || 'Uncategorized'] = (byCategory[asset.category || 'Uncategorized'] || 0) + 1
      const tier = asset.ipPriorityTier || 'Unclassified'
      byIpTier[tier] = (byIpTier[tier] || 0) + 1
      const prov = asset.aiDeclaration?.isAIAssisted ? 'AI Assisted' : asset.contentProvenance || 'Fully Custom'
      byProvenance[prov] = (byProvenance[prov] || 0) + 1

      const risk = getAssetRiskAssessment(asset, rightsRecords, approvals)
      byRiskTier[risk.level] = (byRiskTier[risk.level] || 0) + 1

      if (typeof asset.commercialPotentialScore === 'number') {
        commercialScoredCount += 1
        commercialScoreSum += asset.commercialPotentialScore
      }
      if (asset.estimatedAudienceReach && String(asset.estimatedAudienceReach).trim() !== '') {
        reachDeclaredCount += 1
      }
    }

    for (const alert of alerts) {
      protectionGapsByType[alert.type] = (protectionGapsByType[alert.type] || 0) + 1
    }

    return NextResponse.json({
      success: true,
      summary: {
        totalAssets: assets.length,
        totalAlerts: alerts.length,
        byStatus,
        byCategory,
        byIpTier,
        byRiskTier,
        byProvenance,
        protectionGapsByType,
        averageCommercialPotential:
          commercialScoredCount > 0 ? Number((commercialScoreSum / commercialScoredCount).toFixed(2)) : null,
        commercialScoredCount,
        reachDeclaredCount,
      },
      alerts,
    })
  } catch (error: any) {
    console.error('Error computing portfolio intelligence:', error)
    return NextResponse.json({ error: error?.message || 'Failed to compute portfolio intelligence' }, { status: 500 })
  }
}
