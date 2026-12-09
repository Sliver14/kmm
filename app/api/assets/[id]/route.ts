import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const rows = await sql`
      SELECT 
        id, name, ministry_id as "ministryId", type, agency, unit, category,
        category_group as "categoryGroup", subcategory,
        creator_name as "creatorName", creator_role as "creatorRole",
        creator_skill as "creatorSkill", contributors,
        status, COALESCE(production_status, 'In Production') as "productionStatus",
        COALESCE(review_status, status, 'Pending') as "reviewStatus",
        created_date as "createdDate", created_time as "createdTime",
        tags, description, thumb_type as "thumbType", poster_url as "posterUrl",
        rights_holder as "rightsHolder", attributes,
        archive_status as "archiveStatus", created_at as "createdAt", updated_at as "updatedAt"
      FROM assets
      WHERE id = ${id}
      LIMIT 1
    `

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
    }

    const asset = rows[0]
    const attrs =
      typeof asset.attributes === 'object' && asset.attributes !== null
        ? asset.attributes
        : typeof asset.attributes === 'string'
          ? JSON.parse(asset.attributes)
          : {}
    return NextResponse.json({
      success: true,
      asset: {
        ...asset,
        tags: Array.isArray(asset.tags) ? asset.tags : typeof asset.tags === 'string' ? JSON.parse(asset.tags) : [],
        contributors: Array.isArray(asset.contributors) ? asset.contributors : typeof asset.contributors === 'string' ? JSON.parse(asset.contributors) : [],
        attributes: attrs,
        ...(attrs.owner !== undefined ? { owner: attrs.owner } : {}),
        ...(attrs.ownerCertificateRef !== undefined ? { ownerCertificateRef: attrs.ownerCertificateRef } : {}),
        ...(attrs.trademarkStatus !== undefined ? { trademarkStatus: attrs.trademarkStatus } : {}),
        ...(attrs.distributionLicense !== undefined ? { distributionLicense: attrs.distributionLicense } : {}),
        ...(attrs.productionLicensees !== undefined ? { productionLicensees: attrs.productionLicensees } : {}),
        ...(attrs.territory !== undefined ? { territory: attrs.territory } : {}),
        ...(attrs.territoryClearanceStatus !== undefined ? { territoryClearanceStatus: attrs.territoryClearanceStatus } : {}),
        ...(attrs.contentProvenance !== undefined ? { contentProvenance: attrs.contentProvenance } : {}),
        ...(attrs.songWriter !== undefined ? { songWriter: attrs.songWriter } : {}),
        ...(attrs.songWriterProvenance !== undefined ? { songWriterProvenance: attrs.songWriterProvenance } : {}),
        ...(attrs.ipPriorityTier !== undefined ? { ipPriorityTier: attrs.ipPriorityTier } : {}),
        ...(attrs.commercialPotentialScore !== undefined ? { commercialPotentialScore: attrs.commercialPotentialScore } : {}),
        ...(attrs.estimatedAudienceReach !== undefined ? { estimatedAudienceReach: attrs.estimatedAudienceReach } : {}),
        ...(attrs.aiDeclaration !== undefined ? { aiDeclaration: attrs.aiDeclaration } : {}),
        ...(attrs.sourceProvenance !== undefined ? { sourceProvenance: attrs.sourceProvenance } : {}),
        ...(attrs.unauthorisedReuseFlag !== undefined ? { unauthorisedReuseFlag: attrs.unauthorisedReuseFlag } : {}),
        ...(attrs.versionHistory !== undefined ? { versionHistory: attrs.versionHistory } : {}),
        ...(attrs.archive !== undefined ? { archive: attrs.archive } : {}),
        ...(attrs.documents !== undefined ? { documents: attrs.documents } : {}),
      },
    })
  } catch (error: any) {
    console.error('Error fetching asset by id:', error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch asset' }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()
    const {
      name,
      status,
      productionStatus,
      reviewStatus,
      agency,
      category,
      subcategory,
      version,
      description,
      tags,
      posterUrl,
      attributes,
      contributors,
      rightsHolder,
      owner,
      ownerCertificateRef,
      trademarkStatus,
      distributionLicense,
      productionLicensees,
      territory,
      territoryClearanceStatus,
      contentProvenance,
      songWriter,
      songWriterProvenance,
      ipPriorityTier,
      commercialPotentialScore,
      estimatedAudienceReach,
      aiDeclaration,
      sourceProvenance,
      unauthorisedReuseFlag,
      versionHistory,
      archive,
      documents,
    } = body

    const existing = await sql`SELECT id, attributes FROM assets WHERE id = ${id} LIMIT 1`
    if (existing.length === 0) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 })
    }

    let currentAttrs: Record<string, any> = {}
    try {
      const raw = existing[0].attributes
      currentAttrs = typeof raw === 'object' && raw !== null ? raw : typeof raw === 'string' ? JSON.parse(raw) : {}
    } catch {
      currentAttrs = {}
    }

    const institutionalUpdates: Record<string, any> = {}
    const institutionalFields: Record<string, any> = {
      owner,
      ownerCertificateRef,
      trademarkStatus,
      distributionLicense,
      productionLicensees,
      territory,
      territoryClearanceStatus,
      contentProvenance,
      songWriter,
      songWriterProvenance,
      ipPriorityTier,
      commercialPotentialScore,
      estimatedAudienceReach,
      aiDeclaration,
      sourceProvenance,
      unauthorisedReuseFlag,
      versionHistory,
      archive,
      documents,
      ...(version !== undefined ? { version } : {}),
    }
    for (const [k, v] of Object.entries(institutionalFields)) {
      if (v !== undefined) institutionalUpdates[k] = v
    }

    const hasAttrChanges = attributes !== undefined || Object.keys(institutionalUpdates).length > 0
    const mergedAttributes = hasAttrChanges
      ? {
          ...currentAttrs,
          ...(attributes && typeof attributes === 'object' ? attributes : {}),
          ...institutionalUpdates,
        }
      : null

    const tagsJson = tags !== undefined ? JSON.stringify(tags) : null
    const attributesJson = mergedAttributes !== null ? JSON.stringify(mergedAttributes) : null
    const contributorsJson = contributors !== undefined ? JSON.stringify(contributors) : null
    const resolvedRightsHolder = rightsHolder ?? owner ?? null

    await sql`
      UPDATE assets
      SET 
        name = COALESCE(${name ?? null}, name),
        production_status = COALESCE(${productionStatus ?? null}, production_status),
        review_status = COALESCE(${reviewStatus ?? (['Approved', 'Pending', 'In Review', 'Under Review', 'Requires Attention', 'Draft'].includes(status) ? status : null)}, review_status),
        status = COALESCE(${status ?? reviewStatus ?? null}, status),
        agency = COALESCE(${agency ?? null}, agency),
        unit = COALESCE(${agency ?? null}, unit),
        category = COALESCE(${category ?? null}, category),
        subcategory = COALESCE(${subcategory ?? null}, subcategory),
        description = COALESCE(${description ?? null}, description),
        poster_url = COALESCE(${posterUrl ?? null}, poster_url),
        rights_holder = COALESCE(${resolvedRightsHolder}, rights_holder),
        tags = CASE WHEN ${tagsJson} IS NOT NULL THEN ${tagsJson}::jsonb ELSE tags END,
        attributes = CASE WHEN ${attributesJson} IS NOT NULL THEN ${attributesJson}::jsonb ELSE attributes END,
        contributors = CASE WHEN ${contributorsJson} IS NOT NULL THEN ${contributorsJson}::jsonb ELSE contributors END,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `

    return NextResponse.json({ success: true, message: 'Asset updated successfully' })
  } catch (error: any) {
    console.error('Error updating asset:', error)
    return NextResponse.json({ error: error?.message || 'Failed to update asset' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Delete dependent records first to satisfy FK constraints
    await sql`DELETE FROM approvals WHERE asset_id = ${id}`
    await sql`DELETE FROM rights_records WHERE asset_id = ${id}`
    await sql`DELETE FROM relationships WHERE source_id = ${id} OR target_id = ${id}`
    await sql`DELETE FROM asset_files WHERE asset_id = ${id}`
    await sql`DELETE FROM assets WHERE id = ${id}`
    return NextResponse.json({ success: true, message: 'Asset deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting asset:', error)
    return NextResponse.json({ error: error?.message || 'Failed to delete asset' }, { status: 500 })
  }
}
