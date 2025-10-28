import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { logger } from '@/lib/logger'
import { supabaseAdmin } from '@/lib/supabase'

const prisma = new PrismaClient()

// GET /api/products - List products with filters
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search')
    const brand = searchParams.get('brand')
    const active = searchParams.get('active')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')

    // Try database first, fallback to mock data
    try {
      // Build query for Supabase
      let query = supabaseAdmin.from('Product').select('*', { count: 'exact' })

      if (brand) {
        query = query.eq('brand', brand)
      }

      if (active !== null) {
        query = query.eq('isActive', active === 'true')
      }

      if (search) {
        query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%,description.ilike.%${search}%`)
      }

      // Get products with pagination
      const { data: products, error, count } = await query
        .order('createdAt', { ascending: false })
        .range((page - 1) * limit, page * limit - 1)

      if (error) throw error

      // Map database fields to frontend expected format
      const mappedProducts = (products || []).map((product: any) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        family: product.description,
        active: product.isActive,
        standardPrice: product.price,
        brand: product.brand,
        finish: null,
        material: null,
        dimensions: null,
        itemIdAcu: product.itemIdAcu,
        uom: product.uom,
        itemClass: product.category,
        imageUrl: null,
        specUrl: null,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      }))

      return NextResponse.json({
        products: mappedProducts,
        pagination: {
          page,
          limit,
          total: count || 0,
          pages: Math.ceil((count || 0) / limit),
        },
      })
    } catch (dbError) {
      await logger.warn('Database unavailable, using mock data', { error: dbError })
      
      // Fallback to mock data
      const mockProducts = [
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

      // Apply filters to mock data
      let filteredProducts = [...mockProducts]

      if (brand) {
        filteredProducts = filteredProducts.filter(p => p.brand === brand)
      }

      if (active !== null) {
        const isActive = active === 'true'
        filteredProducts = filteredProducts.filter(p => p.active === isActive)
      }

      if (search) {
        const searchLower = search.toLowerCase()
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(searchLower) ||
          p.sku.toLowerCase().includes(searchLower) ||
          (p.family && p.family.toLowerCase().includes(searchLower)) ||
          (p.finish && p.finish.toLowerCase().includes(searchLower)) ||
          (p.material && p.material.toLowerCase().includes(searchLower))
        )
      }

      // Apply pagination
      const total = filteredProducts.length
      const startIndex = (page - 1) * limit
      const endIndex = startIndex + limit
      const paginatedProducts = filteredProducts.slice(startIndex, endIndex)

      return NextResponse.json({
        products: paginatedProducts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      })
    }
  } catch (error) {
    await logger.error({
      relatedType: 'Product',
      relatedId: 'LIST',
      stage: 'API',
      userFriendly: 'Products API error',
      raw: error instanceof Error ? error.message : String(error),
      retryable: false
    })
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/products - Create new product
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Validate required fields
    if (!body.name || !body.productCode) {
      return NextResponse.json(
        { error: 'Name and Product Code are required fields' },
        { status: 400 }
      )
    }

    // Try database first, fallback to mock response
    try {
      // Check if product code already exists
      const { data: existingProduct } = await supabaseAdmin
        .from('Product')
        .select('id')
        .eq('sku', body.productCode)
        .single()
      
      if (existingProduct) {
        return NextResponse.json(
          { error: 'Product with this product code already exists' },
          { status: 409 }
        )
      }

      // Create new product using Supabase with correct column names
      const productId = `product_${Date.now()}_${Math.random().toString(36).substring(7)}`
      const now = new Date()
      
      const { data: newProduct, error: createError } = await supabaseAdmin
        .from('Product')
        .insert({
          id: productId,
          name: body.name,
          sku: body.productCode,
          description: body.description || null,
          isActive: body.active !== undefined ? body.active : true,
          price: body.standardPrice ? parseFloat(body.standardPrice) : 0,
          brand: 'APU',
          category: null,
          itemIdAcu: body.productCode,
          uom: 'EA',
          updatedAt: now
        })
        .select()
        .single()

      if (createError) throw createError

      await logger.info('Product created successfully', { productId: newProduct.id, sku: newProduct.sku })

      // Map database fields to frontend expected format
      const mappedProduct = {
        id: newProduct.id,
        name: newProduct.name,
        sku: newProduct.sku,
        family: newProduct.description,
        active: newProduct.isActive,
        standardPrice: newProduct.price,
        brand: newProduct.brand,
        finish: null,
        material: null,
        dimensions: null,
        itemIdAcu: newProduct.itemIdAcu,
        uom: newProduct.uom,
        itemClass: newProduct.category,
        imageUrl: null,
        specUrl: null,
        createdAt: newProduct.createdAt,
        updatedAt: newProduct.updatedAt
      }

      return NextResponse.json({
        product: mappedProduct,
        message: 'Product created successfully'
      }, { status: 201 })
    } catch (dbError) {
      await logger.warn('Database unavailable, returning mock response', { error: dbError })
      
      // Fallback: Return a mock product response
      const mockProduct = {
        id: Date.now().toString(),
        name: body.name,
        sku: body.productCode,
        family: body.description || null,
        active: body.active !== undefined ? body.active : true,
        standardPrice: body.standardPrice ? parseFloat(body.standardPrice) : 0,
        brand: 'APU',
        finish: null,
        material: null,
        dimensions: null,
        itemIdAcu: body.productCode,
        uom: 'EA',
        itemClass: null,
        imageUrl: null,
        specUrl: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      return NextResponse.json({
        product: mockProduct,
        message: 'Product created successfully (mock mode)'
      }, { status: 201 })
    }
  } catch (error) {
    await logger.error({
      relatedType: 'Product',
      relatedId: 'CREATE',
      stage: 'API',
      userFriendly: 'Error creating product',
      raw: error instanceof Error ? error.message : String(error),
      retryable: false,
      payload: { body }
    })
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}









