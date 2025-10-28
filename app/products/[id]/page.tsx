'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Edit, Trash2, Package, DollarSign, Tag, Building2, Calendar, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { useAlertModals } from '@/lib/alert-utils'

interface Product {
  id: string
  name: string
  sku: string
  family?: string
  active: boolean
  standardPrice: number
  brand: string
  finish?: string
  material?: string
  dimensions?: string
  itemIdAcu: string
  uom?: string
  itemClass?: string
  imageUrl?: string
  specUrl?: string
  createdAt: string
  updatedAt: string
}



export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { showSuccessAlert, showErrorAlert, showConfirmDialog } = useAlertModals()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchProduct = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/products/${id}`)
      if (response.ok) {
        const data = await response.json()
        setProduct(data.product)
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

  const handleDelete = async () => {
    if (!product) return

    const confirmed = await showConfirmDialog(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
    )

    if (confirmed) {
      try {
        const response = await fetch(`/api/products/${product.id}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          showSuccessAlert('Product deleted successfully')
          router.push('/products')
        } else {
          const error = await response.json()
          showErrorAlert(error.message || 'Failed to delete product')
        }
      } catch (error) {
        console.error('Error deleting product:', error)
        showErrorAlert('Failed to delete product')
      }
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

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Product not found</h3>
          <p className="text-gray-500 mb-4">The product you&apos;re looking for doesn&apos;t exist.</p>
          <Button asChild>
            <Link href="/products">Back to Products</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/products">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Products
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
                <p className="text-gray-600">Product Details</p>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" asChild>
                <Link href={`/products/${product.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Product Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="h-5 w-5 mr-2" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">SKU</label>
                    <p className="text-lg font-mono">{product.sku || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Brand</label>
                    <p className="text-lg">{product.brand || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Product Family</label>
                    <p className="text-lg">{product.family || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Item Class</label>
                    <p className="text-lg">{product.itemClass || 'Not specified'}</p>
                  </div>
                </div>
                
              </CardContent>
            </Card>

            {/* Product Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Tag className="h-5 w-5 mr-2" />
                  Product Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Finish</label>
                    <p className="text-lg">{product.finish || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Material</label>
                    <p className="text-lg">{product.material || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Dimensions</label>
                    <p className="text-lg">{product.dimensions || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Unit of Measure</label>
                    <p className="text-lg">{product.uom || 'EA'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Acumatica Item ID</label>
                    <p className="text-lg font-mono">{product.itemIdAcu || 'Not specified'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>


            {/* Resources */}
            {(product.imageUrl || product.specUrl) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <ExternalLink className="h-5 w-5 mr-2" />
                    Resources
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {product.imageUrl && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Product Image</label>
                      <div className="mt-2">
                        <a 
                          href={product.imageUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          View Image
                        </a>
                      </div>
                    </div>
                  )}
                  {product.specUrl && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Specifications</label>
                      <div className="mt-2">
                        <a 
                          href={product.specUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          View Specifications
                        </a>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Pricing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">
                    ${product.standardPrice.toFixed(2)}
                  </div>
                  <p className="text-sm text-gray-500">Standard Price</p>
                </div>
              </CardContent>
            </Card>

            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Active Status</span>
                  <Badge variant={product.active ? "default" : "secondary"}>
                    {product.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Timestamps */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Timestamps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-500">Created</label>
                  <p className="text-sm">{new Date(product.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Last Updated</label>
                  <p className="text-sm">{new Date(product.updatedAt).toLocaleDateString()}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
