import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { acumaticaClient } from '@/lib/acumatica'
import { logger } from '@/lib/logger'
import { quoteSyncQueue } from '@/lib/quote-sync-queue'

export async function POST(req: NextRequest) {
  try {
    const { quoteId } = await req.json()
    
    if (!quoteId) {
      return NextResponse.json(
        { error: 'Quote ID is required' },
        { status: 400 }
      )
    }

    console.log(`[MANUAL_SYNC] Starting manual sync for quote: ${quoteId}`)

    // Fetch the quote from Supabase
    const { data: quote, error: quoteError } = await supabase
      .from('Quote')
      .select(`
        *,
        Opportunity:opportunityId (
          id,
          name,
          stage,
          amount,
          Account:accountId (
            id,
            name,
            type,
            customerIdAcu,
            acumaticaStatus
          )
        )
      `)
      .eq('id', quoteId)
      .single()

    if (quoteError || !quote) {
      console.error(`[MANUAL_SYNC] Quote not found:`, quoteError)
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    console.log(`[MANUAL_SYNC] Found quote: ${quote.number}, Customer ID: ${quote.customerIdAcu}`)

    // Update quote status to indicate sync attempt
    await supabase
      .from('Quote')
      .update({
        syncStatus: 'PENDING',
        acumaticaSyncError: 'Manual sync in progress...',
        updatedAt: new Date().toISOString()
      })
      .eq('id', quoteId)

    // Add quote to sync queue instead of immediate sync
    await quoteSyncQueue.addQuote(quoteId, 1) // High priority for manual sync
    
    // Update quote status to indicate it's queued
    await supabase
      .from('Quote')
      .update({
        syncStatus: 'PENDING',
        acumaticaSyncError: 'Quote queued for sync to Acumatica',
        updatedAt: new Date().toISOString()
      })
      .eq('id', quoteId)

    console.log(`[MANUAL_SYNC] Quote ${quote.number} added to sync queue`)
    
    return NextResponse.json({
      success: true,
      message: `Quote ${quote.number} added to sync queue. It will be synced to Acumatica shortly.`,
      acumaticaQuoteId: null
    })

  } catch (error) {
    console.error(`[MANUAL_SYNC] Error during manual sync:`, error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error during manual sync',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// Helper function to sync quote to Acumatica
async function syncQuoteToAcumatica(quote: any, body: any, forceSalesforce: boolean = false) {
  try {
    console.log(`[ACUMATICA_SYNC] Starting quote sync to Acumatica...`)
    
    // Use the exported acumaticaClient instance
    
    console.log(`[ACUMATICA_SYNC] Quote details:`, {
      quoteId: quote.id,
      quoteNumber: quote.number,
      customerIdAcu: quote.customerIdAcu,
      accountId: quote.accountId,
      opportunityId: quote.opportunityId
    })
    
    console.log(`[ACUMATICA_SYNC] Syncing quote to Acumatica: Quote ID: ${quote.id}, Quote Number: ${quote.number}, Customer ID: ${quote.customerIdAcu}`)
    
    // Create the new Acumatica payload structure directly
    const lineTotal = (body.lineItems || []).reduce((sum: number, item: any) => sum + (item.lineTotal || 0), 0)
    const subtotal = Number(quote.subTotal) || lineTotal
    const taxAmount = Number(quote.tax) || 0
    const shippingAmount = Number(quote.shipping) || 0
    const total = subtotal + taxAmount + shippingAmount

    // Format dates
    const formatDate = (date: Date | string | null | undefined): string => {
      if (!date) return new Date().toISOString().split('T')[0]
      const d = new Date(date)
      return d.toISOString().split('T')[0]
    }
    
    // Get billing and shipping information with defaults
    const billTo = (quote.billTo as any) || {}
    const shipTo = (quote.shipTo as any) || {}
    
    // Ensure we have valid Customer ID
    const customerId = quote.customerIdAcu || quote.customerId || null
    
    console.log(`[ACUMATICA_SYNC] Using Customer ID: ${customerId}`)
    
    const acumaticaPayload = {
      "UsrCCSubTotal": { "value": subtotal },
      "UsrCCRequestedTransferDate": { "value": formatDate(quote.expirationDate) },
      "Status": { "value": quote.status || "Draft" },
      "ShipVia": { "value": quote.shipVia || "CCWOLWDA" },
      "ShipToContactOverride": { "value": true },
      "ShipToContact": {
        "Phone1": { "value": shipTo.phone || "" },
        "Email": { "value": shipTo.email || "" },
        "BusinessName": { "value": shipTo.company || "" },
        "Attention": { "value": shipTo.contact || "" }
      },
      "ShipToAddressOverride": { "value": true },
      "ShipToAddress": {
        "RevisionID": { "value": "1" },
        "Validated": { "value": true },
        "IsValidated": { "value": true },
        "State": { "value": shipTo.state || "CA" },
        "PostalCode": { "value": shipTo.zipCode || "90210" },
        "Country": { "value": shipTo.country || "US" },
        "City": { "value": shipTo.city || "Los Angeles" },
        "AddressLine2": { "value": "" },
        "AddressLine1": { "value": shipTo.street || "123 Main Street" }
      },
      "ShippingSettings": { "ShipVia": { "value": quote.shipVia || "CCWOLWDA" } },
      "RequestedOn": { "value": formatDate(quote.createdAt) },
      "OrderType": { "value": quote.orderType || "QT" },
      "OrderTotal": { "value": total },
      "OrderNbr": { "value": quote.number || "" },
      "LeadTime": { "value": quote.leadTime || "8-9 Weeks" },
      "HoldReason": { "value": quote.holdReason || "Ready to Convert" },
      "FinancialSettings": {
        "Terms": { "value": quote.terms || "5050" },
        "Branch": { "value": quote.branch || "PU" }
      },
      "ExternalRef": { "value": quote.externalRef || `CRM-${quote.number}` },
      "Description": { "value": quote.description || (quote as any).name || "" },
      "CustomerOrder": { "value": quote.customerOrder || "" },
      "CustomerID": { "value": customerId },
      "custom": {
        "Document": {
          "AttributeRSMCONFIRM": { "value": (quote.customAttributes as any)?.rsmConfirm || false },
          "AttributePONUMBER": { "value": (quote.customAttributes as any)?.poNumber || "" },
          "AttributePAYMENTEMA": { "value": (quote.customAttributes as any)?.paymentEmail || null },
          "AttributeHANDEMAIL": { "value": (quote.customAttributes as any)?.handEmail || false },
          "AttributeEMAILDFA": { "value": billTo.email || "" },
          "AttributeDRAWRQDATE": { "value": (quote.customAttributes as any)?.drawRequestDate || null },
          "AttributeDFASENT": { "value": (quote.customAttributes as any)?.dfaSent || false },
          "AttributeCLOSEDATE": { "value": formatDate(quote.closeDate || quote.expirationDate) },
          "AttributeCCINFO": { "value": (quote.customAttributes as any)?.ccInfo || false }
        }
      },
      "CuryPremiumFreightAmt": { "value": shippingAmount },
      "CuryTaxTotal": { "value": taxAmount },
      "CuryOpenTaxTotal": { "value": taxAmount },
      "BillToContactOverride": { "value": true },
      "BillToContact": {
        "Phone1": { "value": billTo.phone || "" },
        "Email": { "value": billTo.email || "" },
        "BusinessName": { "value": billTo.company || "" },
        "Attention": { "value": billTo.contact || "" }
      },
      "BillToAddressOverride": { "value": true },
      "BillToAddress": {
        "RevisionID": { "value": "1" },
        "Validated": { "value": true },
        "IsValidated": { "value": true },
        "State": { "value": billTo.state || "CA" },
        "PostalCode": { "value": billTo.zipCode || "90210" },
        "Country": { "value": billTo.country || "US" },
        "City": { "value": billTo.city || "Los Angeles" },
        "AddressLine2": { "value": "" },
        "AddressLine1": { "value": billTo.street || "123 Main Street" }
      },
      "Date": { "value": formatDate(quote.createdAt) }
    }
    
    console.log(`[ACUMATICA_SYNC] Sending payload to Acumatica: Order Number: ${acumaticaPayload.OrderNbr.value}, Customer ID: ${acumaticaPayload.CustomerID.value}`)
    
        // Send to Acumatica using Salesforce endpoint
        console.log(`[ACUMATICA_SYNC] Calling acumaticaClient.createOrUpdateQuote with Salesforce endpoint...`)
        const response = await acumaticaClient.createOrUpdateQuote(acumaticaPayload, forceSalesforce)
    
    console.log(`[ACUMATICA_SYNC] Acumatica response received:`, {
      success: response.success,
      id: response.id,
      quoteNumber: response.quoteNumber,
      error: response.error
    })
    
    if (response.success) {
      console.log(`[ACUMATICA_SYNC] Quote created successfully in Acumatica!`)
      return {
        success: true,
        id: response.id,
        quoteNumber: response.quoteNumber || response.id
      }
    } else {
      console.error(`[ACUMATICA_SYNC] Acumatica creation failed:`, response.error)
      return {
        success: false,
        error: response.error || 'Unknown Acumatica error'
      }
    }

  } catch (error) {
    console.error(`[ACUMATICA_SYNC] Exception during sync:`, error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
