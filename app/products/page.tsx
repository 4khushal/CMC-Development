'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Package, DollarSign, Tag, Building2, Plus, Eye, Edit } from 'lucide-react'
import Link from 'next/link'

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



export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    isActive: ''
  })

  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch('/api/products')
      if (response.ok) {
        const data = await response.json()
        setProducts(data.products)
      } else {
        // Fallback to mock data
        const mockProducts: Product[] = [
          {
            id: '1',
            name: 'APU Architectural Panel - Charcoal',
            sku: 'APU-SID-001',
            family: 'Architectural Panels',
            standardPrice: 45.50,
            brand: 'APU',
            finish: 'Charcoal',
            material: 'Steel',
            dimensions: '12x8 inches',
            active: true,
            itemIdAcu: 'APU-SID-001',
            uom: 'SQ',
            itemClass: 'Panel',
            imageUrl: '',
            specUrl: '',
            createdAt: '2024-01-15T10:30:00Z',
            updatedAt: '2024-01-15T10:30:00Z'
          },
          {
            id: '2',
            name: 'PU Trim Board - White',
            sku: 'PU-TRM-002',
            family: 'Trim Boards',
            standardPrice: 28.75,
            brand: 'PU',
            finish: 'White',
            material: 'Aluminum',
            dimensions: '6x1 inches',
            active: true,
            itemIdAcu: 'PU-TRM-002',
            uom: 'LN',
            itemClass: 'Trim',
            imageUrl: '',
            specUrl: '',
            createdAt: '2024-01-14T14:20:00Z',
            updatedAt: '2024-01-14T14:20:00Z'
          },
          {
            id: '3',
            name: 'SBS Corner Accessory Kit',
            sku: 'SBS-ACC-003',
            family: 'Accessories',
            standardPrice: 125.00,
            brand: 'SBS',
            finish: 'Natural',
            material: 'Steel',
            dimensions: 'Various',
            active: true,
            itemIdAcu: 'SBS-ACC-003',
            uom: 'EA',
            itemClass: 'Accessory',
            imageUrl: '',
            specUrl: '',
            createdAt: '2024-01-13T09:15:00Z',
            updatedAt: '2024-01-13T09:15:00Z'
          },
          {
            id: '4',
            name: 'WB Installation Tool Set',
            sku: 'WB-TOOL-004',
            family: 'Tools',
            standardPrice: 89.99,
            brand: 'WB',
            finish: 'Chrome',
            material: 'Steel',
            dimensions: 'Toolbox',
            active: false,
            itemIdAcu: 'WB-TOOL-004',
            uom: 'EA',
            itemClass: 'Tool',
            imageUrl: '',
            specUrl: '',
            createdAt: '2024-01-12T16:45:00Z',
            updatedAt: '2024-01-12T16:45:00Z'
          }
        ]

        // Filter products based on search criteria
        let filtered = mockProducts
        
        if (filters.search) {
          filtered = filtered.filter(product => 
            product.name.toLowerCase().includes(filters.search.toLowerCase()) ||
            product.sku?.toLowerCase().includes(filters.search.toLowerCase()) ||
            product.family?.toLowerCase().includes(filters.search.toLowerCase()) ||
            product.finish?.toLowerCase().includes(filters.search.toLowerCase()) ||
            product.material?.toLowerCase().includes(filters.search.toLowerCase())
          )
        }
        
        if (filters.isActive !== '') {
          const isActive = filters.isActive === 'true'
          filtered = filtered.filter(product => product.active === isActive)
        }

        setProducts(filtered)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading products...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Products</h1>
              <p className="text-gray-600">Manage your product catalog</p>
            </div>
            <div>
              <Button asChild>
                <Link href="/products/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Product
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search products..."
                    className="pl-10"
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  />
                </div>
              </div>
              


              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={filters.isActive || "all"} onValueChange={(value) => setFilters(prev => ({ ...prev, isActive: value === "all" ? "" : value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full table-auto">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      SKU
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Family
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr 
                      key={product.id} 
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => {
                        console.log('🖱️ [PRODUCT ROW CLICK]', {
                          productId: product.id,
                          productName: product.name,
                          timestamp: new Date().toISOString()
                        })
                        window.location.href = `/products/${product.id}`
                      }}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-mono">{product.sku || 'No SKU'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {product.family || 'No family'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          ${product.standardPrice.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={product.active ? "default" : "secondary"}>
                          {product.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {new Date(product.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div 
                          className="flex space-x-2"
                          onClick={(e) => {
                            e.stopPropagation()
                            console.log('🖱️ [PRODUCT ACTIONS CLICK]', {
                              productId: product.id,
                              timestamp: new Date().toISOString()
                            })
                          }}
                        >
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/products/${product.id}`}>
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Link>
                          </Button>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/products/${product.id}/edit`}>
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {products.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 mb-4">
                {filters.search || filters.isActive
                  ? 'Try adjusting your filters to see more results.'
                  : 'No products available in the catalog.'}
              </p>
              <div className="flex justify-center space-x-4">
                <Button asChild>
                  <Link href="/products/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Link>
                </Button>
                <Button variant="outline" onClick={() => setFilters({ search: '', isActive: '' })}>
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}









