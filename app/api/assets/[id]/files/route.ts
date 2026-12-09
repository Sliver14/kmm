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
        id,
        asset_id as "assetId",
        ministry_id as "ministryId",
        file_name as "name",
        file_type as "type",
        mime_type as "mimeType",
        formatted_size as "size",
        resolution,
        duration_seconds as "durationSeconds",
        codec as "format",
        language,
        checksum_sha256 as "checksum",
        storage_provider as "storageProvider",
        storage_key as "storageKey",
        download_url as "downloadUrl",
        is_master as "isMaster",
        version,
        COALESCE(file_stage, 'Approved Master') as "fileStage",
        uploaded_by as "uploadedBy",
        status,
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM asset_files
      WHERE asset_id = ${id}
      ORDER BY created_at DESC
    `

    return NextResponse.json({ success: true, count: rows.length, files: rows })
  } catch (error: any) {
    console.error('Error fetching asset files:', error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch asset files' }, { status: 500 })
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: assetId } = await params
    const body = await req.json()
    const {
      id,
      ministryId = 'min-kmm',
      name,
      fileType = 'video',
      format = 'FILE',
      size = '0 MB',
      fileStage = 'Approved Master',
      version = 'v1.0',
      checksum = null,
      downloadUrl = null,
      storageProvider = 'r2',
      storageKey = null,
      uploadedBy = 'Portal Officer',
    } = body

    if (!name?.trim()) {
      return NextResponse.json({ error: 'File name is required' }, { status: 400 })
    }

    const fileId = id || `file-${Date.now()}`
    const isMaster = fileStage === 'Approved Master' || fileStage === 'Final Version'

    await sql`
      INSERT INTO asset_files (
        id, asset_id, ministry_id, file_name, file_type, formatted_size,
        codec, checksum_sha256, storage_provider, storage_key, download_url,
        is_master, version, file_stage, uploaded_by, status
      ) VALUES (
        ${fileId}, ${assetId}, ${ministryId}, ${name.trim()}, ${fileType}, ${size},
        ${format}, ${checksum}, ${storageProvider}, ${storageKey}, ${downloadUrl},
        ${isMaster}, ${version}, ${fileStage}, ${uploadedBy}, 'active'
      )
      ON CONFLICT (id) DO UPDATE SET
        file_name = EXCLUDED.file_name,
        file_type = EXCLUDED.file_type,
        formatted_size = EXCLUDED.formatted_size,
        codec = EXCLUDED.codec,
        version = EXCLUDED.version,
        file_stage = EXCLUDED.file_stage,
        download_url = COALESCE(EXCLUDED.download_url, asset_files.download_url),
        updated_at = CURRENT_TIMESTAMP
    `

    return NextResponse.json({ success: true, id: fileId })
  } catch (error: any) {
    console.error('Error saving asset file:', error)
    return NextResponse.json({ error: error?.message || 'Failed to save asset file' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: assetId } = await params
    const { searchParams } = new URL(req.url)
    const fileId = searchParams.get('fileId')
    if (!fileId) {
      return NextResponse.json({ error: 'fileId query parameter is required' }, { status: 400 })
    }

    await sql`DELETE FROM asset_files WHERE id = ${fileId} AND asset_id = ${assetId}`
    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting asset file:', error)
    return NextResponse.json({ error: error?.message || 'Failed to delete asset file' }, { status: 500 })
  }
}
