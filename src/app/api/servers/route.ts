import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { query } from '@/lib/db'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

function getUserIdFromToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return decoded.userId
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '')

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = getUserIdFromToken(token)
    if (!userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    // Get user's servers
    const result = await query(
      `SELECT s.* FROM servers s
       JOIN server_members sm ON s.id = sm.server_id
       WHERE sm.user_id = $1`,
      [userId]
    )

    return NextResponse.json({ servers: result.rows })
  } catch (error) {
    console.error('Get servers error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '')

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = getUserIdFromToken(token)
    if (!userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const { name, icon_url } = await req.json()

    if (!name) {
      return NextResponse.json({ error: 'Server name required' }, { status: 400 })
    }

    // Create server
    const result = await query(
      'INSERT INTO servers (name, icon_url, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, icon_url, userId]
    )

    const server = result.rows[0]

    // Add owner as member
    await query(
      'INSERT INTO server_members (server_id, user_id, role) VALUES ($1, $2, $3)',
      [server.id, userId, 'owner']
    )

    // Create default channels
    await query(
      'INSERT INTO channels (server_id, name, type, position) VALUES ($1, $2, $3, $4), ($5, $6, $7, $8)',
      [server.id, 'general', 'text', 0, server.id, 'General', 'voice', 1]
    )

    return NextResponse.json({ server })
  } catch (error) {
    console.error('Create server error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
