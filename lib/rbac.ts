import { Brand, UserRole } from '@prisma/client'

export interface UserProfile {
  id: string
  email: string
  role: UserRole
  brandScope: Brand[]
}

export function canAccessBrand(user: UserProfile, brand: Brand): boolean {
  if (user.role === 'ADMIN') return true
  return user.brandScope.includes(brand)
}

export function canRead(user: UserProfile, brand: Brand): boolean {
  return canAccessBrand(user, brand)
}

export function canWrite(user: UserProfile, brand: Brand): boolean {
  if (user.role === 'VIEWER') return false
  return canAccessBrand(user, brand)
}

export function canDelete(user: UserProfile, brand: Brand): boolean {
  if (user.role === 'ADMIN') return true
  if (user.role === 'SALES' || user.role === 'OPS') return false
  return false
}

export function canSync(user: UserProfile): boolean {
  return user.role === 'ADMIN' || user.role === 'OPS'
}

export function canManageOrders(user: UserProfile): boolean {
  return user.role === 'ADMIN' || user.role === 'OPS'
}

export function canViewErrors(user: UserProfile): boolean {
  return user.role === 'ADMIN'
}

export function getAccessibleBrands(user: UserProfile): Brand[] {
  if (user.role === 'ADMIN') {
    return ['APU', 'PU', 'SBS', 'WB', 'SY', 'HL']
  }
  return user.brandScope
}









