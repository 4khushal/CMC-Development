try {
    Write-Host "Analyzing tax validation issues in Acumatica integration..."
    
    # First, let's check what the current error is
    Write-Host "`n=== TESTING CURRENT QUOTE CREATION ==="
    $testQuote = @{
        opportunityId = "test-tax-validation"
        quoteName = "Tax Validation Test Quote"
        amount = 100.00
        terms = "PREPAY"
        lineItems = @()
    }
    
    $response = Invoke-RestMethod -Uri 'http://localhost:3001/api/quotes' -Method POST -Body ($testQuote | ConvertTo-Json -Depth 3) -ContentType 'application/json'
    
    Write-Host "Current error: $($response.quote.lastSyncError)"
    
    # Let's also check what existing quotes look like in Acumatica
    Write-Host "`n=== ANALYZING EXISTING ACUMATICA QUOTES ==="
    $quotesResponse = Invoke-RestMethod -Uri 'http://localhost:3001/api/acumatica/quotes' -Method GET
    
    if ($quotesResponse.quotes -and $quotesResponse.quotes.Count -gt 0) {
        Write-Host "Found $($quotesResponse.quotes.Count) quotes in Acumatica"
        
        # Look at a working quote to understand the structure
        $workingQuote = $quotesResponse.quotes | Where-Object { $_.Status.value -eq "Completed" } | Select-Object -First 1
        
        if ($workingQuote) {
            Write-Host "`nAnalyzing working quote structure:"
            Write-Host "Order Number: $($workingQuote.OrderNbr)"
            Write-Host "Status: $($workingQuote.Status)"
            Write-Host "Order Total: $($workingQuote.OrderTotal)"
            Write-Host "Tax Total: $($workingQuote.TaxTotal)"
            Write-Host "Customer: $($workingQuote.CustomerID)"
            
            # Check if it has tax-related fields
            if ($workingQuote.PSObject.Properties.Name -contains "TaxZone") {
                Write-Host "Tax Zone: $($workingQuote.TaxZone)"
            }
            if ($workingQuote.PSObject.Properties.Name -contains "TaxCalculationMode") {
                Write-Host "Tax Calculation Mode: $($workingQuote.TaxCalculationMode)"
            }
            if ($workingQuote.PSObject.Properties.Name -contains "CuryOpenTaxTotal") {
                Write-Host "Open Tax Total: $($workingQuote.CuryOpenTaxTotal)"
            }
            if ($workingQuote.PSObject.Properties.Name -contains "CuryTaxTotal") {
                Write-Host "Currency Tax Total: $($workingQuote.CuryTaxTotal)"
            }
            if ($workingQuote.PSObject.Properties.Name -contains "CuryMarginAmt") {
                Write-Host "Margin Amount: $($workingQuote.CuryMarginAmt)"
            }
        }
    }
    
} catch {
    Write-Host "Error analyzing tax validation:"
    Write-Host $_.Exception.Message
}
