try {
    Write-Host "Getting Acumatica data from different endpoints..."
    
    # Try to get inventory items
    Write-Host "`n=== GETTING INVENTORY ITEMS ==="
    try {
        $inventoryResponse = Invoke-RestMethod -Uri 'http://localhost:3001/api/acumatica/inventory' -Method GET
        Write-Host "Inventory response:"
        Write-Host ($inventoryResponse | ConvertTo-Json -Depth 3)
    } catch {
        Write-Host "Inventory error: $($_.Exception.Message)"
    }
    
    # Try to get items from quotes endpoint
    Write-Host "`n=== GETTING ITEMS FROM QUOTES ==="
    try {
        $itemsResponse = Invoke-RestMethod -Uri 'http://localhost:3001/api/acumatica/items' -Method GET
        Write-Host "Items response:"
        Write-Host ($itemsResponse | ConvertTo-Json -Depth 3)
    } catch {
        Write-Host "Items error: $($_.Exception.Message)"
    }
    
    # Try to get inventory from quotes
    Write-Host "`n=== GETTING INVENTORY FROM QUOTES ==="
    try {
        $inventoryFromQuotesResponse = Invoke-RestMethod -Uri 'http://localhost:3001/api/acumatica/inventory-from-quotes' -Method GET
        Write-Host "Inventory from quotes response:"
        Write-Host ($inventoryFromQuotesResponse | ConvertTo-Json -Depth 3)
    } catch {
        Write-Host "Inventory from quotes error: $($_.Exception.Message)"
    }
    
    # Try direct Acumatica test
    Write-Host "`n=== TESTING ACUMATICA CONNECTION ==="
    try {
        $testResponse = Invoke-RestMethod -Uri 'http://localhost:3001/api/test-acumatica' -Method GET
        Write-Host "Test response:"
        Write-Host ($testResponse | ConvertTo-Json -Depth 3)
    } catch {
        Write-Host "Test error: $($_.Exception.Message)"
    }
    
} catch {
    Write-Host "General error:"
    Write-Host $_.Exception.Message
}
