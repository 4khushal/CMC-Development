import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { RegisterSchema } from '@/lib/validation'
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
    const validationResult = RegisterSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: 'Invalid input',
          details: validationResult.error.errors 
        },
        { status: 400 }
      )
    }

    const { email, password, name, role = 'SALES', brandScope = ['APU'] } = validationResult.data

    // Check if user already exists
    const { data: existingUser } = await supabaseAdmin
      .from('User')
      .select('id')
      .eq('email', email)
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const saltRounds = 12
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Create user in our User table
    const { data: newUser, error: userError } = await supabaseAdmin
      .from('User')
      .insert({
        email,
        name,
        role,
        brandScope,
        passwordHash,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })
      .select()
      .single()

    if (userError || !newUser) {
      logger.error({
        stage: 'auth',
        userFriendly: 'User registration failed',
        raw: `Failed to create user: ${userError?.message || 'Unknown error'}`
      })
      return NextResponse.json(
        { error: 'Failed to create user account' },
        { status: 500 }
      )
    }

    // Also create user in Supabase Auth for consistency
    try {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true, // Auto-confirm email for now
        user_metadata: {
          name,
          role,
          brandScope
        }
      })

      if (authError) {
        logger.warn({
          stage: 'auth',
          userFriendly: 'Supabase Auth user creation failed',
          raw: `Supabase Auth error: ${authError.message}`
        })
        // Don't fail the registration if Supabase Auth fails
      }
    } catch (authError) {
      logger.warn({
        stage: 'auth',
        userFriendly: 'Supabase Auth user creation failed',
        raw: `Supabase Auth error: ${authError}`
      })
      // Don't fail the registration if Supabase Auth fails
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role,
        brandScope: newUser.brandScope
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    )

    logger.info({
      stage: 'auth',
      userFriendly: 'User registered successfully',
      raw: `New user registered: ${email}`
    })

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        brandScope: newUser.brandScope
      },
      token
    }, { status: 201 })

  } catch (error) {
    logger.error({
      stage: 'auth',
      userFriendly: 'Registration failed',
      raw: error instanceof Error ? error.message : 'Unknown error'
    })
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
