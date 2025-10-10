try {
    Write-Host "Creating a quote that matches existing working quote structure..."
    
    # Create a quote that matches the structure of existing working quotes
    $workingQuote = @{
        opportunityId = "test-opportunity-working-structure"
        quoteName = "Working Structure Quote - Manufacturing Equipment"
        amount = 360.00
        terms = "PREPAY"
        lineItems = @(
            @{
                productName = "21.5inLx5.5inWx2inH Planter Well Tapered Reservoir"
                description = "21.5inLx5.5inWx2inH Planter Well Tapered Reservoir"
                quantity = 6
                unitPrice = 60.00
                discountPct = 0
                lineTotal = 360.00
            }
        )
    }
    
    Write-Host "Creating quote with working structure:"
    Write-Host ($workingQuote | ConvertTo-Json -Depth 3)
    
    Write-Host "`nSending request to CRM API..."
    $response = Invoke-RestMethod -Uri 'http://localhost:3001/api/quotes' -Method POST -Body ($workingQuote | ConvertTo-Json -Depth 3) -ContentType 'application/json'
    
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
    
    # Now check if the quote appears in Acumatica
    Write-Host "`n=== CHECKING ACUMATICA FOR NEW QUOTE ==="
    try {
        $quotesResponse = Invoke-RestMethod -Uri 'http://localhost:3001/api/acumatica/quotes' -Method GET
        if ($quotesResponse.quotes -and $quotesResponse.quotes.Count -gt 0) {
            Write-Host "Found $($quotesResponse.quotes.Count) quotes in Acumatica"
            
            # Look for the newest quote
            $latestQuote = $quotesResponse.quotes | Sort-Object { [datetime]$_.LastModified.value } -Descending | Select-Object -First 1
            Write-Host "Latest quote in Acumatica:"
            Write-Host "- Order Number: $($latestQuote.OrderNbr)"
            Write-Host "- Description: $($latestQuote.Description)"
            Write-Host "- Customer: $($latestQuote.CustomerID)"
            Write-Host "- Status: $($latestQuote.Status)"
            Write-Host "- Order Total: $($latestQuote.OrderTotal)"
        } else {
            Write-Host "No quotes found in Acumatica"
        }
    } catch {
        Write-Host "Error checking Acumatica quotes: $($_.Exception.Message)"
    }
    
} catch {
    Write-Host "Error creating quote:"
    Write-Host $_.Exception.Message
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response body: $responseBody"
    }
}
