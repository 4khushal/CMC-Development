import { NextRequest, NextResponse } from 'next/server'
import { persistentMockStore } from '@/lib/persistent-mock-store'

// GET /api/accounts-supabase/[id] - Get account by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id
    console.log('🔍 [DEBUG] Fetching account with ID:', accountId)
    
    // Find account in persistent mock store
    const account = persistentMockStore.accounts.getById(accountId)
    
    if (!account) {
      console.log('❌ [DEBUG] Account not found:', accountId)
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    console.log('✅ [DEBUG] Account found:', account.name)
    return NextResponse.json({ account })
  } catch (error) {
    console.error('❌ [DEBUG] Error fetching account:', error)
    return NextResponse.json(
      { error: 'Failed to fetch account' },
      { status: 500 }
    )
  }
}

// PUT /api/accounts-supabase/[id] - Update account by ID
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id
    const body = await req.json()
    console.log('🔄 [DEBUG] Updating account:', accountId, body)

    // Find account in persistent mock store
    const account = persistentMockStore.accounts.getById(accountId)

    if (!account) {
      console.log('❌ [DEBUG] Account not found for update:', accountId)
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    // Update account
    const updatedAccount = persistentMockStore.accounts.update(accountId, body)

    console.log('✅ [DEBUG] Account updated:', updatedAccount.name)

    return NextResponse.json({
      account: updatedAccount
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error updating account:', error)
    return NextResponse.json(
      { error: 'Failed to update account' },
      { status: 500 }
    )
  }
}

// DELETE /api/accounts-supabase/[id] - Delete account by ID
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const accountId = params.id
    console.log('🗑️ [DEBUG] Deleting account:', accountId)

    // Find account in persistent mock store
    const account = persistentMockStore.accounts.getById(accountId)

    if (!account) {
      console.log('❌ [DEBUG] Account not found for deletion:', accountId)
      return NextResponse.json(
        { error: 'Account not found' },
        { status: 404 }
      )
    }

    const deletedAccount = persistentMockStore.accounts.delete(accountId)

    console.log('✅ [DEBUG] Account deleted:', deletedAccount.name)

    return NextResponse.json({
      message: 'Account deleted successfully',
      account: deletedAccount
    })
  } catch (error) {
    console.error('❌ [DEBUG] Error deleting account:', error)
    return NextResponse.json(
      { error: 'Failed to delete account' },
      { status: 500 }
    )
  }
}