import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { LoginSchema } from '@/lib/validation'
import { logger } from '@/lib/logger'
import { env } from '@/lib/env'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

const JWT_SECRET = env.JWT_SECRET
const JWT_EXPIRES_IN = '24h'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Validate input
    const validationResult = LoginSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input',
          details: validationResult.error.errors 
        },
        { status: 400 }
      )
    }

    const { email, password } = validationResult.data

    // Check if user exists in our User table
    const { data: user, error: userError } = await supabaseAdmin
      .from('User')
      .select('*')
      .eq('email', email)
      .eq('isActive', true)
      .single()

    if (userError || !user) {
      logger.error({
        stage: 'auth',
        userFriendly: 'Invalid credentials',
        raw: `Login attempt for non-existent user: ${email}`
      })
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if user has a password set (for users created through Supabase Auth)
    if (!user.passwordHash) {
      // This user was created through Supabase Auth, use Supabase authentication
      const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password,
      })

      if (authError || !authData.user) {
        logger.error({
          stage: 'auth',
          userFriendly: 'Invalid credentials',
          raw: `Supabase auth failed for user: ${email}`
        })
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        )
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user.id,
          email: user.email,
          role: user.role,
          brandScope: user.brandScope
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      )

      logger.info({
        stage: 'auth',
        userFriendly: 'User logged in successfully',
        raw: `User ${email} logged in via Supabase Auth`
      })

      return NextResponse.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          brandScope: user.brandScope
        },
        token
      })
    }

    // Verify password for users with password hash
    const isValidPassword = await bcrypt.compare(password, user.passwordHash)
    if (!isValidPassword) {
      logger.error({
        stage: 'auth',
        userFriendly: 'Invalid credentials',
        raw: `Invalid password for user: ${email}`
      })
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id,
        email: user.email,
        role: user.role,
        brandScope: user.brandScope
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    // Update last login time
    await supabaseAdmin
      .from('User')
      .update({ 
        lastLoginAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      .eq('id', user.id)

    logger.info({
      stage: 'auth',
      userFriendly: 'User logged in successfully',
      raw: `User ${email} logged in successfully`
    })

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        brandScope: user.brandScope
      },
      token
    })

  } catch (error) {
    logger.error({
      stage: 'auth',
      userFriendly: 'Login failed',
      raw: error instanceof Error ? error.message : 'Unknown error'
    })
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
