// Simple in-memory store for mock products
// This allows us to persist product data created in mock mode

interface MockProduct {
  id: string
  name: string
  sku: string
  family?: string
  standardPrice: number
  active: boolean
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

class MockProductStore {
  private products: Map<string, MockProduct> = new Map()

  // Add a product to the store
  addProduct(product: MockProduct): void {
    this.products.set(product.id, product)
  }

  // Get a product by ID
  getProduct(id: string): MockProduct | undefined {
    return this.products.get(id)
  }

  // Get all products
  getAllProducts(): MockProduct[] {
    return Array.from(this.products.values())
  }

  // Update a product
  updateProduct(id: string, updates: Partial<MockProduct>): MockProduct | undefined {
    const existing = this.products.get(id)
    if (existing) {
      const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() }
      this.products.set(id, updated)
      return updated
    }
    return undefined
  }

  // Delete a product
  deleteProduct(id: string): boolean {
    return this.products.delete(id)
  }

  // Check if product exists
  hasProduct(id: string): boolean {
    return this.products.has(id)
  }
}

// Export a singleton instance
export const mockProductStore = new MockProductStore()

// Export the interface for type safety
export type { MockProduct }
