import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const ministryId = searchParams.get('ministryId') || 'min-kmm'
    const assetId = searchParams.get('assetId')

    const rows = assetId
      ? await sql`
          SELECT 
            id, 
            title, 
            subtitle, 
            time, 
            user_name as "user", 
            agency, 
            unit, 
            type, 
            color, 
            COALESCE(icon_type, icon, 'file') as "iconType", 
            timestamp,
            asset_id as "assetId",
            asset_name as "assetName",
            action_type as "actionType",
            details,
            created_at as "createdAt"
          FROM activities
          WHERE ministry_id = ${ministryId} AND asset_id = ${assetId}
          ORDER BY created_at DESC
          LIMIT 100
        `
      : await sql`
          SELECT 
            id, 
            title, 
            subtitle, 
            time, 
            user_name as "user", 
            agency, 
            unit, 
            type, 
            color, 
            COALESCE(icon_type, icon, 'file') as "iconType", 
            timestamp,
            asset_id as "assetId",
            asset_name as "assetName",
            action_type as "actionType",
            details,
            created_at as "createdAt"
          FROM activities
          WHERE ministry_id = ${ministryId}
          ORDER BY created_at DESC
          LIMIT 100
        `

    return NextResponse.json({
      success: true,
      count: rows.length,
      activities: rows,
    })
  } catch (error: any) {
    console.error('Error fetching activities:', error)
    return NextResponse.json({ error: error?.message || 'Failed to fetch activities' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      title,
      subtitle = '',
      time = 'Just now',
      user = 'Super Admin',
      agency = 'Lovetoons',
      unit = 'Lovetoons',
      type = 'file',
      color = 'bg-blue-100 text-blue-700',
      iconType = 'file',
      timestamp = Date.now(),
      ministryId = 'min-kmm',
      assetId = null,
      assetName = null,
      actionType = null,
      details = null,
    } = body

    if (!title?.trim()) {
      return NextResponse.json({ error: 'Activity title is required' }, { status: 400 })
    }

    const id = `act-${Date.now().toString().slice(-6)}`

    await sql`
      INSERT INTO activities (
        id, ministry_id, title, subtitle, time,
        user_name, agency, unit, type, color, icon_type, timestamp,
        asset_id, asset_name, action_type, details
      ) VALUES (
        ${id}, ${ministryId}, ${title}, ${subtitle}, ${time},
        ${user}, ${agency}, ${unit}, ${actionType || type}, ${color}, ${iconType}, ${timestamp},
        ${assetId}, ${assetName}, ${actionType}, ${details}
      )
    `

    return NextResponse.json({ success: true, message: 'Activity logged', id })
  } catch (error: any) {
    console.error('Error creating activity:', error)
    return NextResponse.json({ error: error?.message || 'Failed to create activity' }, { status: 500 })
  }
}
