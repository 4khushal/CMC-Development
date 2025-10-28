'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { useAlertModals } from '@/lib/alert-utils'

interface InventoryItem {
  inventoryId: string
  description: string
  unitPrice: number
  quantity: number
  uom: string
  warehouseId: string
}

export default function AcumaticaQuoteCreator() {
  const [quoteNumber, setQuoteNumber] = useState('')
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([
    {
      inventoryId: 'WW-TAP-21',
      description: '21.5inLx5.5inWx2inH Planter Well Tapered Reservoir',
      unitPrice: 60.00,
      quantity: 1,
      uom: 'EA',
      warehouseId: 'LOSOLIVOS'
    }
  ])
  const [isCreating, setIsCreating] = useState(false)
  const [result, setResult] = useState<any>(null)
  const { showErrorAlert, showSuccessAlert } = useAlertModals()

  const addInventoryItem = () => {
    setInventoryItems([...inventoryItems, {
      inventoryId: '',
      description: '',
      unitPrice: 0,
      quantity: 1,
      uom: 'EA',
      warehouseId: 'LOSOLIVOS'
    }])
  }

  const updateInventoryItem = (index: number, field: keyof InventoryItem, value: any) => {
    const updated = [...inventoryItems]
    updated[index] = { ...updated[index], [field]: value }
    setInventoryItems(updated)
  }

  const removeInventoryItem = (index: number) => {
    setInventoryItems(inventoryItems.filter((_, i) => i !== index))
  }

  const createQuote = async () => {
    if (!quoteNumber.trim()) {
      showErrorAlert('Please enter a quote number')
      return
    }

    if (inventoryItems.length === 0) {
      showErrorAlert('Please add at least one inventory item')
      return
    }

    setIsCreating(true)
    setResult(null)

    try {
      const response = await fetch('/api/quotes/create-simple-acumatica', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quoteNumber,
          inventoryItems: inventoryItems.filter(item => 
            item.inventoryId.trim() && item.description.trim() && item.unitPrice > 0
          )
        }),
      })

      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        message: 'Failed to create quote',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    } finally {
      setIsCreating(false)
    }
  }

  const totalAmount = inventoryItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0)

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">Create Quote with Acumatica Inventory</h2>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="quoteNumber">Quote Number</Label>
            <Input
              id="quoteNumber"
              value={quoteNumber}
              onChange={(e) => setQuoteNumber(e.target.value)}
              placeholder="e.g., QT12345"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <Label>Inventory Items</Label>
              <Button onClick={addInventoryItem} variant="outline" size="sm">
                Add Item
              </Button>
            </div>
            
            <div className="space-y-3">
              {inventoryItems.map((item, index) => (
                <Card key={index} className="p-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <Label>Inventory ID</Label>
                      <Input
                        value={item.inventoryId}
                        onChange={(e) => updateInventoryItem(index, 'inventoryId', e.target.value)}
                        placeholder="e.g., WW-TAP-21"
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Input
                        value={item.description}
                        onChange={(e) => updateInventoryItem(index, 'description', e.target.value)}
                        placeholder="Item description"
                      />
                    </div>
                    <div>
                      <Label>Unit Price</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => updateInventoryItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateInventoryItem(index, 'quantity', parseInt(e.target.value) || 1)}
                      />
                    </div>
                    <div>
                      <Label>UOM</Label>
                      <Input
                        value={item.uom}
                        onChange={(e) => updateInventoryItem(index, 'uom', e.target.value)}
                        placeholder="EA"
                      />
                    </div>
                    <div>
                      <Label>Warehouse</Label>
                      <Input
                        value={item.warehouseId}
                        onChange={(e) => updateInventoryItem(index, 'warehouseId', e.target.value)}
                        placeholder="LOSOLIVOS"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        onClick={() => removeInventoryItem(index)}
                        variant="destructive"
                        size="sm"
                        disabled={inventoryItems.length === 1}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-gray-600">
                    Line Total: ${(item.unitPrice * item.quantity).toFixed(2)}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-lg font-semibold">
              Total Amount: ${totalAmount.toFixed(2)}
            </div>
          </div>

          <Button 
            onClick={createQuote} 
            disabled={isCreating || !quoteNumber.trim() || inventoryItems.length === 0}
            className="w-full"
          >
            {isCreating ? 'Creating Quote...' : 'Create Quote in Acumatica'}
          </Button>
        </div>
      </Card>

      {result && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Result</h3>
          <div className={`p-4 rounded-lg ${result.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
            <div className="font-semibold">{result.message}</div>
            {result.success && (
              <div className="mt-2 space-y-1 text-sm">
                <div>Quote Number: {result.quoteNumber?.value || result.quoteNumber}</div>
                <div>Line Items: {result.lineItemCount}</div>
                <div>Total Amount: ${result.totalAmount?.toFixed(2)}</div>
                {result.inventoryItems && (
                  <div>
                    <div className="font-medium mt-2">Items Created:</div>
                    <ul className="list-disc list-inside ml-4">
                      {result.inventoryItems.map((item: any, index: number) => (
                        <li key={index}>
                          {item.inventoryId} - {item.description} (Qty: {item.quantity}, Price: ${item.unitPrice})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
            {result.error && (
              <div className="mt-2 text-sm">
                <div className="font-medium">Error:</div>
                <div className="font-mono text-xs bg-gray-100 p-2 rounded mt-1">
                  {result.error}
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  )
}
