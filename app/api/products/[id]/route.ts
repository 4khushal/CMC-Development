import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { logger } from '@/lib/logger'
import { supabaseAdmin } from '@/lib/supabase'

const prisma = new PrismaClient()

// GET /api/products/[id] - Get product by ID
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const productId = params.id
    
    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      )
    }

    // Try database first, fallback to mock data
    try {
      const { data: product, error } = await supabaseAdmin
        .from('Product')
        .select('*')
        .eq('id', productId)
        .single()
      
      if (error || !product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        )
      }

      // Map database fields to frontend expected format
      const mappedProduct = {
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
      }

      return NextResponse.json({
        product: mappedProduct
      }, {
        headers: {
          'Cache-Control': 'public, max-age=60, s-maxage=60',
        }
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

      const product = mockProducts.find(p => p.id === productId)
      
      if (!product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        product
      }, {
        headers: {
          'Cache-Control': 'public, max-age=60, s-maxage=60',
        }
      })
    }
  } catch (error) {
    await logger.error({
      relatedType: 'Product',
      relatedId: productId,
      stage: 'API',
      userFriendly: 'Error fetching product',
      raw: error instanceof Error ? error.message : String(error),
      retryable: false
    })
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/products/[id] - Update product
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const productId = params.id
    const body = await req.json()
    
    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      )
    }

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId }
    })
    
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Check if SKU already exists (excluding current product)
    if (body.sku && body.sku !== existingProduct.sku) {
      const skuExists = await prisma.product.findUnique({
        where: { sku: body.sku }
      })
      if (skuExists) {
        return NextResponse.json(
          { error: 'Product with this SKU already exists' },
          { status: 409 }
        )
      }
    }

    // Update product
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        name: body.name,
        sku: body.sku,
        family: body.family,
        active: body.active,
        standardPrice: body.standardPrice ? parseFloat(body.standardPrice) : existingProduct.standardPrice,
        brand: body.brand,
        finish: body.finish,
        material: body.material,
        dimensions: body.dimensions,
        itemIdAcu: body.itemIdAcu,
        uom: body.uom,
        itemClass: body.itemClass,
        imageUrl: body.imageUrl,
        specUrl: body.specUrl
      }
    })

    await logger.info('Product updated successfully', { productId: updatedProduct.id, sku: updatedProduct.sku })

    return NextResponse.json({
      product: updatedProduct,
      message: 'Product updated successfully'
    })
  } catch (error) {
    await logger.error({
      relatedType: 'Product',
      relatedId: productId,
      stage: 'API',
      userFriendly: 'Error updating product',
      raw: error instanceof Error ? error.message : String(error),
      retryable: false
    })
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/products/[id] - Delete product
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const productId = params.id
    
    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      )
    }

    // Check if product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        quoteLines: true,
        orderLines: true
      }
    })
    
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Check if product is used in quotes or orders
    if (existingProduct.quoteLines.length > 0 || existingProduct.orderLines.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete product that is used in quotes or orders' },
        { status: 409 }
      )
    }

    // Delete product
    await prisma.product.delete({
      where: { id: productId }
    })

    await logger.info('Product deleted successfully', { productId, sku: existingProduct.sku })

    return NextResponse.json({
      message: 'Product deleted successfully'
    })
  } catch (error) {
    await logger.error({
      relatedType: 'Product',
      relatedId: productId,
      stage: 'API',
      userFriendly: 'Error deleting product',
      raw: error instanceof Error ? error.message : String(error),
      retryable: false
    })
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
