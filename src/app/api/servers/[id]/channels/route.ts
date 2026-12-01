import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { query } from '@/lib/db'

const JWT_SECRET = process.env.SECRET || 'your-secret-key-change-in-production'

function getUserIdFromToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded.userId
  } catch {
    return null
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '')

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = getUserIdFromToken(token)
    if (!userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const { id: serverId } = await params

    // Check if user is member of server
    const memberCheck = await query(
      'SELECT id FROM server_members WHERE server_id = $1 AND user_id = $2',
      [serverId, userId]
    )

    if (memberCheck.rows.length === 0) {
      return NextResponse.json({ error: 'Not a member' }, { status: 403 })
    }

    // Get channels
    const result = await query(
      'SELECT * FROM channels WHERE server_id = $1 ORDER BY position',
      [serverId]
    )

    return NextResponse.json({ channels: result.rows })
  } catch (error) {
    console.error('Get channels error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
