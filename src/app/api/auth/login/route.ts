import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query } from '@/lib/db'

const JWT_SECRET = process.env.SECRET || 'your-secret-key-change-in-production'

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    console.log('Login attempt for email:', email)

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Missing email or password' },
        { status: 400 }
      )
    }

    // Find user by email
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    )

    console.log('User query result:', result.rows.length > 0 ? 'User found' : 'User not found')

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Invalid credentials - user not found' },
        { status: 401 }
      )
    }

    const user = result.rows[0]

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash)

    console.log('Password validation:', validPassword ? 'Success' : 'Failed')

    if (!validPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials - incorrect password' },
        { status: 401 }
      )
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    // Return user without password
    const { password_hash, ...userWithoutPassword } = user

    console.log('Login successful for user:', user.username)

    return NextResponse.json({
      user: userWithoutPassword,
      token,
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
