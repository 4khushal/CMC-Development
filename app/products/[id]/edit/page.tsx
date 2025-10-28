'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, Save, Package } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface ProductFormData {
  name: string
  sku: string
  family: string
  standardPrice: string
  brand: string
  finish: string
  material: string
  dimensions: string
  itemIdAcu: string
  uom: string
  itemClass: string
  imageUrl: string
  specUrl: string
  active: boolean
}


const brandOptions = [
  { value: 'APU', label: 'APU' },
  { value: 'PU', label: 'PU' },
  { value: 'SBS', label: 'SBS' },
  { value: 'WB', label: 'WB' },
  { value: 'SY', label: 'SY' },
  { value: 'HL', label: 'HL' }
]

const uomOptions = [
  { value: 'EA', label: 'Each (EA)' },
  { value: 'FT', label: 'Feet (FT)' },
  { value: 'SQ', label: 'Square Feet (SQ)' },
  { value: 'LN', label: 'Linear Feet (LN)' },
  { value: 'LB', label: 'Pounds (LB)' },
  { value: 'KG', label: 'Kilograms (KG)' }
]


export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const { showSuccessAlert, showErrorAlert } = useAlertModals()
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    sku: '',
    family: '',
    standardPrice: '',
    brand: 'APU',
    finish: '',
    material: '',
    dimensions: '',
    itemIdAcu: '',
    uom: 'EA',
    itemClass: '',
    imageUrl: '',
    specUrl: '',
    active: true
  })
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchProduct = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`)
      if (response.ok) {
        const data = await response.json()
        const product = data.product
        setFormData({
          name: product.name || '',
          sku: product.sku || '',
          family: product.family || '',
          standardPrice: product.standardPrice?.toString() || '',
          brand: product.brand || 'APU',
          finish: product.finish || '',
          material: product.material || '',
          dimensions: product.dimensions || '',
          itemIdAcu: product.itemIdAcu || '',
          uom: product.uom || 'EA',
          itemClass: product.itemClass || '',
          imageUrl: product.imageUrl || '',
          specUrl: product.specUrl || '',
          active: product.active !== undefined ? product.active : true
        })
      } else {
        showErrorAlert('Product not found')
        router.push('/products')
      }
    } catch (error) {
      console.error('Error fetching product:', error)
      showErrorAlert('Failed to load product')
      router.push('/products')
    } finally {
      setLoading(false)
    }
  }, [router, showErrorAlert])

  useEffect(() => {
    if (params.id) {
      fetchProduct(params.id as string)
    }
  }, [params.id, fetchProduct])

  const handleInputChange = (field: keyof ProductFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // No required field validation - all fields are optional

      // Convert price to number
      const price = parseFloat(formData.standardPrice)
      if (isNaN(price) || price < 0) {
        showErrorAlert('Please enter a valid price')
        return
      }

      const response = await fetch(`/api/products/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          standardPrice: price
        }),
      })

      if (response.ok) {
        const result = await response.json()
        showSuccessAlert('Product updated successfully!')
        router.push(`/products/${params.id}`)
      } else {
        const error = await response.json()
        showErrorAlert(error.message || 'Failed to update product')
      }
    } catch (error) {
      console.error('Error updating product:', error)
      showErrorAlert('An error occurred while updating the product')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/products/${params.id}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Product
              </Link>
            </Button>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Product</h1>
            <p className="text-gray-600">Update product information</p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Package className="h-5 w-5 mr-2" />
              Product Information
            </CardTitle>
            <CardDescription>
              Update the product details below. Fields marked with * are required.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Enter product name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sku">SKU *</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => handleInputChange('sku', e.target.value)}
                    placeholder="Enter SKU"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand">Brand</Label>
                  <Select value={formData.brand} onValueChange={(value) => handleInputChange('brand', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Brand" />
                    </SelectTrigger>
                    <SelectContent>
                      {brandOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="itemIdAcu">Acumatica Item ID</Label>
                  <Input
                    id="itemIdAcu"
                    value={formData.itemIdAcu}
                    onChange={(e) => handleInputChange('itemIdAcu', e.target.value)}
                    placeholder="Enter Acumatica Item ID"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="itemClass">Item Class</Label>
                  <Input
                    id="itemClass"
                    value={formData.itemClass}
                    onChange={(e) => handleInputChange('itemClass', e.target.value)}
                    placeholder="Enter item class"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="family">Product Family</Label>
                  <Input
                    id="family"
                    value={formData.family}
                    onChange={(e) => handleInputChange('family', e.target.value)}
                    placeholder="Enter product family"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="standardPrice">Standard Price</Label>
                  <Input
                    id="standardPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.standardPrice}
                    onChange={(e) => handleInputChange('standardPrice', e.target.value)}
                    placeholder="0.00"
                  />
                </div>


                <div className="space-y-2">
                  <Label htmlFor="uom">Unit of Measure</Label>
                  <Select value={formData.uom} onValueChange={(value) => handleInputChange('uom', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select UOM" />
                    </SelectTrigger>
                    <SelectContent>
                      {uomOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Product Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="finish">Finish</Label>
                  <Input
                    id="finish"
                    value={formData.finish}
                    onChange={(e) => handleInputChange('finish', e.target.value)}
                    placeholder="Enter finish"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="material">Material</Label>
                  <Input
                    id="material"
                    value={formData.material}
                    onChange={(e) => handleInputChange('material', e.target.value)}
                    placeholder="Enter material"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dimensions">Dimensions</Label>
                  <Input
                    id="dimensions"
                    value={formData.dimensions}
                    onChange={(e) => handleInputChange('dimensions', e.target.value)}
                    placeholder="e.g., 12x8x2 inches"
                  />
                </div>

              </div>

              {/* URLs */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Resources</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="imageUrl">Image URL</Label>
                    <Input
                      id="imageUrl"
                      value={formData.imageUrl}
                      onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="specUrl">Specification URL</Label>
                    <Input
                      id="specUrl"
                      value={formData.specUrl}
                      onChange={(e) => handleInputChange('specUrl', e.target.value)}
                      placeholder="https://example.com/specs.pdf"
                    />
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="active"
                  checked={formData.active}
                  onCheckedChange={(checked: boolean) => handleInputChange('active', checked)}
                />
                <Label htmlFor="active">Product is active</Label>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Button type="button" variant="outline" asChild>
                  <Link href={`/products/${params.id}`}>Cancel</Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Update Product
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
