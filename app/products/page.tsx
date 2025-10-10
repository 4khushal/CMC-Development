'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Package, DollarSign, Tag, Building2 } from 'lucide-react'

interface Product {
  id: string
  sku: string
  name: string
  description?: string
  price: number
  brand: string
  category: string
  isActive: boolean
  itemIdAcu?: string
  createdAt: string
}

const brandColors = {
  APU: 'bg-red-100 text-red-800',
  PU: 'bg-blue-100 text-blue-800',
  SBS: 'bg-green-100 text-green-800',
  WB: 'bg-purple-100 text-purple-800',
  SY: 'bg-orange-100 text-orange-800',
  HL: 'bg-cyan-100 text-cyan-800'
}

const categoryColors = {
  SIDING: 'bg-blue-100 text-blue-800',
  TRIM: 'bg-green-100 text-green-800',
  ACCESSORIES: 'bg-purple-100 text-purple-800',
  TOOLS: 'bg-orange-100 text-orange-800'
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    brand: '',
    category: '',
    isActive: ''
  })

  useEffect(() => {
    fetchProducts()
  }, [filters])

  const fetchProducts = async () => {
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
            sku: 'APU-SID-001',
            name: 'APU Architectural Panel - Charcoal',
            description: 'High-quality architectural panel for commercial applications',
            price: 45.50,
            brand: 'APU',
            category: 'SIDING',
            isActive: true,
            itemIdAcu: 'APU001',
            createdAt: '2024-01-15T10:30:00Z'
          },
          {
            id: '2',
            sku: 'PU-TRM-002',
            name: 'PU Trim Board - White',
            description: 'Durable trim board for residential applications',
            price: 28.75,
            brand: 'PU',
            category: 'TRIM',
            isActive: true,
            itemIdAcu: 'PU002',
            createdAt: '2024-01-14T14:20:00Z'
          },
          {
            id: '3',
            sku: 'SBS-ACC-003',
            name: 'SBS Corner Accessory Kit',
            description: 'Complete corner installation kit',
            price: 125.00,
            brand: 'SBS',
            category: 'ACCESSORIES',
            isActive: true,
            itemIdAcu: 'SBS003',
            createdAt: '2024-01-13T09:15:00Z'
          },
          {
            id: '4',
            sku: 'WB-TOOL-004',
            name: 'WB Installation Tool Set',
            description: 'Professional installation tools',
            price: 89.99,
            brand: 'WB',
            category: 'TOOLS',
            isActive: false,
            createdAt: '2024-01-12T16:45:00Z'
          }
        ]

        // Filter products based on search criteria
        let filtered = mockProducts
        
        if (filters.search) {
          filtered = filtered.filter(product => 
            product.sku.toLowerCase().includes(filters.search.toLowerCase()) ||
            product.name.toLowerCase().includes(filters.search.toLowerCase()) ||
            product.description?.toLowerCase().includes(filters.search.toLowerCase())
          )
        }
        
        if (filters.brand) {
          filtered = filtered.filter(product => product.brand === filters.brand)
        }
        
        if (filters.category) {
          filtered = filtered.filter(product => product.category === filters.category)
        }
        
        if (filters.isActive !== '') {
          const isActive = filters.isActive === 'true'
          filtered = filtered.filter(product => product.isActive === isActive)
        }

        setProducts(filtered)
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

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
                <label className="text-sm font-medium mb-2 block">Brand</label>
                <Select value={filters.brand} onValueChange={(value) => setFilters(prev => ({ ...prev, brand: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All brands" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All brands</SelectItem>
                    <SelectItem value="APU">APU</SelectItem>
                    <SelectItem value="PU">PU</SelectItem>
                    <SelectItem value="SBS">SBS</SelectItem>
                    <SelectItem value="WB">WB</SelectItem>
                    <SelectItem value="SY">SY</SelectItem>
                    <SelectItem value="HL">HL</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Select value={filters.category} onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All categories</SelectItem>
                    <SelectItem value="SIDING">Siding</SelectItem>
                    <SelectItem value="TRIM">Trim</SelectItem>
                    <SelectItem value="ACCESSORIES">Accessories</SelectItem>
                    <SelectItem value="TOOLS">Tools</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={filters.isActive} onValueChange={(value) => setFilters(prev => ({ ...prev, isActive: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All statuses</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{product.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {product.sku}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col space-y-2">
                    <Badge className={brandColors[product.brand as keyof typeof brandColors]}>
                      {product.brand}
                    </Badge>
                    <Badge className={categoryColors[product.category as keyof typeof categoryColors]}>
                      {product.category}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Description */}
                  {product.description && (
                    <div>
                      <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                    </div>
                  )}

                  {/* Price */}
                  <div className="flex items-center">
                    <DollarSign className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-xl font-semibold">
                      ${product.price.toFixed(2)}
                    </span>
                  </div>

                  {/* Acumatica ID */}
                  {product.itemIdAcu && (
                    <div className="flex items-center">
                      <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600">
                        Acumatica: {product.itemIdAcu}
                      </span>
                    </div>
                  )}

                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Package className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600">Status</span>
                    </div>
                    <Badge variant={product.isActive ? "default" : "secondary"}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t">
                    <Button variant="outline" size="sm" className="w-full">
                      <Tag className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {products.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500 mb-4">
                {filters.search || filters.brand || filters.category || filters.isActive
                  ? 'Try adjusting your filters to see more results.'
                  : 'No products available in the catalog.'}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}









