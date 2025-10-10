try {
    Write-Host "Creating a simple quote without line items to test Acumatica sync..."
    
    # Create a quote without line items to avoid margin calculation issues
    $simpleQuote = @{
        opportunityId = "test-opportunity-simple"
        quoteName = "Simple Test Quote - No Line Items"
        amount = 100.00
        terms = "PREPAY"
        lineItems = @()
    }
    
    Write-Host "Creating simple quote with data:"
    Write-Host ($simpleQuote | ConvertTo-Json -Depth 3)
    
    Write-Host "`nSending request to CRM API..."
    $response = Invoke-RestMethod -Uri 'http://localhost:3001/api/quotes' -Method POST -Body ($simpleQuote | ConvertTo-Json -Depth 3) -ContentType 'application/json'
    
    Write-Host "`n=== QUOTE CREATION RESPONSE ==="
    Write-Host ($response | ConvertTo-Json -Depth 3)
    
    if ($response.quote) {
        Write-Host "`n=== QUOTE DETAILS ==="
        Write-Host "Quote ID: $($response.quote.id)"
        Write-Host "Quote Number: $($response.quote.number)"
        Write-Host "Quote Name: $($response.quote.name)"
        Write-Host "Amount: $($response.quote.amount)"
        Write-Host "Sync Status: $($response.quote.syncStatus)"
        Write-Host "Acumatica Quote ID: $($response.quote.acumaticaQuoteId)"
        
        if ($response.quote.lastSyncError) {
            Write-Host "Sync Error: $($response.quote.lastSyncError)"
        }
        
        if ($response.quote.acumaticaQuoteId) {
            Write-Host "`n✅ SUCCESS: Quote synced to Acumatica!"
            Write-Host "Acumatica Quote Number: $($response.quote.acumaticaQuoteId)"
        } else {
            Write-Host "`n❌ FAILED: Quote not synced to Acumatica"
            Write-Host "Error: $($response.quote.lastSyncError)"
        }
    }
    
} catch {
    Write-Host "Error creating simple quote:"
    Write-Host $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response body: $responseBody"
    }
}
