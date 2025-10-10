import { z } from 'zod'
import { Brand, DataSource, ContactRole, MarketSegment, LeadStatus, AccountType, OpportunityStage, SyncStatus, InvoiceStatus, EmailDirection, EmailRelatedType, UserRole } from '@prisma/client'

// Enums
export const BrandSchema = z.nativeEnum(Brand)
export const DataSourceSchema = z.nativeEnum(DataSource)
export const ContactRoleSchema = z.nativeEnum(ContactRole)
export const MarketSegmentSchema = z.nativeEnum(MarketSegment)
export const LeadStatusSchema = z.nativeEnum(LeadStatus)
export const AccountTypeSchema = z.nativeEnum(AccountType)
export const OpportunityStageSchema = z.nativeEnum(OpportunityStage)
export const SyncStatusSchema = z.nativeEnum(SyncStatus)
export const InvoiceStatusSchema = z.nativeEnum(InvoiceStatus)
export const EmailDirectionSchema = z.nativeEnum(EmailDirection)
export const EmailRelatedTypeSchema = z.nativeEnum(EmailRelatedType)
export const UserRoleSchema = z.nativeEnum(UserRole)

// Lead schemas
export const CreateLeadSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  company: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  brand: BrandSchema,
  dataSource: DataSourceSchema,
  productInterest: z.string().optional(),
  contactRole: ContactRoleSchema.optional(),
  marketSegment: MarketSegmentSchema.optional(),
  qualificationNotes: z.string().optional(),
}).refine(data => data.email || data.phone, {
  message: "Either email or phone is required",
  path: ["email"]
})

export const UpdateLeadSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  company: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  brand: BrandSchema.optional(),
  dataSource: DataSourceSchema.optional(),
  productInterest: z.string().optional(),
  contactRole: ContactRoleSchema.optional(),
  marketSegment: MarketSegmentSchema.optional(),
  leadScore: z.number().int().min(0).max(100).optional(),
  status: LeadStatusSchema.optional(),
  qualificationNotes: z.string().optional(),
  duplicateConfidence: z.number().min(0).max(1).optional(),
})

export const ConvertLeadSchema = z.object({
  accountName: z.string().min(1),
  accountType: AccountTypeSchema,
  accountWebsite: z.string().url().optional(),
  contactFirstName: z.string().min(1),
  contactLastName: z.string().min(1),
  contactEmail: z.string().email(),
  contactPhone: z.string().optional(),
  contactTitle: z.string().optional(),
  contactRole: ContactRoleSchema.optional(),
  brandPreference: BrandSchema.optional(),
  marketingOptIn: z.boolean().default(false),
  opportunityUseCase: z.string().optional(),
  opportunityEstimatedInstallDate: z.string().datetime().optional(),
  opportunityBudget: z.number().positive().optional(),
  opportunityPrimaryBrand: BrandSchema,
})

// Account schemas
export const CreateAccountSchema = z.object({
  name: z.string().min(1),
  type: AccountTypeSchema,
  website: z.string().url().optional(),
  billingAddress: z.any().optional(),
  shippingAddress: z.any().optional(),
  customerIdAcu: z.string().optional(),
  primaryBrand: BrandSchema,
})

export const UpdateAccountSchema = z.object({
  name: z.string().min(1).optional(),
  type: AccountTypeSchema.optional(),
  website: z.string().url().optional(),
  billingAddress: z.any().optional(),
  shippingAddress: z.any().optional(),
  customerIdAcu: z.string().optional(),
  acumaticaStatus: z.enum(['PENDING', 'SYNCED', 'ERROR']).optional(),
  primaryBrand: BrandSchema.optional(),
})

// Contact schemas
export const CreateContactSchema = z.object({
  accountId: z.string().uuid(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  title: z.string().optional(),
  contactRole: ContactRoleSchema.optional(),
  brandPreference: BrandSchema.optional(),
  marketingOptIn: z.boolean().default(false),
})

export const UpdateContactSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  title: z.string().optional(),
  contactRole: ContactRoleSchema.optional(),
  brandPreference: BrandSchema.optional(),
  marketingOptIn: z.boolean().optional(),
})

// Opportunity schemas
export const CreateOpportunitySchema = z.object({
  accountId: z.string().uuid(),
  primaryContactId: z.string().uuid().optional(),
  stage: OpportunityStageSchema.default('PROSPECTING'),
  useCase: z.string().optional(),
  estimatedInstallDate: z.string().datetime().optional(),
  budget: z.number().positive().optional(),
  primaryBrand: BrandSchema,
})

export const UpdateOpportunitySchema = z.object({
  primaryContactId: z.string().uuid().optional(),
  stage: OpportunityStageSchema.optional(),
  useCase: z.string().optional(),
  estimatedInstallDate: z.string().datetime().optional(),
  budget: z.number().positive().optional(),
  probability: z.number().int().min(0).max(100).optional(),
  primaryBrand: BrandSchema.optional(),
})

// Quote schemas
export const CreateQuoteSchema = z.object({
  opportunityId: z.string().uuid(),
  number: z.string().min(1),
  expirationDate: z.string().datetime().optional(),
  terms: z.string().optional(),
  billTo: z.any().optional(),
  shipTo: z.any().optional(),
  headerDiscountPct: z.number().min(0).max(100).default(0),
  tax: z.number().min(0).default(0),
  shipping: z.number().min(0).default(0),
})

export const UpdateQuoteSchema = z.object({
  number: z.string().min(1).optional(),
  expirationDate: z.string().datetime().optional(),
  terms: z.string().optional(),
  billTo: z.any().optional(),
  shipTo: z.any().optional(),
  headerDiscountPct: z.number().min(0).max(100).optional(),
  tax: z.number().min(0).optional(),
  shipping: z.number().min(0).optional(),
})

export const CreateQuoteLineSchema = z.object({
  quoteId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  discountPct: z.number().min(0).max(100).default(0),
  brand: BrandSchema,
  finish: z.string().optional(),
  color: z.string().optional(),
  dimensions: z.string().optional(),
  customizationsJson: z.any().optional(),
})

export const UpdateQuoteLineSchema = z.object({
  quantity: z.number().int().positive().optional(),
  unitPrice: z.number().positive().optional(),
  discountPct: z.number().min(0).max(100).optional(),
  brand: BrandSchema.optional(),
  finish: z.string().optional(),
  color: z.string().optional(),
  dimensions: z.string().optional(),
  customizationsJson: z.any().optional(),
})

// Order schemas
export const CreateOrderSchema = z.object({
  accountId: z.string().uuid(),
  opportunityId: z.string().uuid(),
  number: z.string().min(1),
  requestedShipDate: z.string().datetime().optional(),
  billTo: z.any().optional(),
  shipTo: z.any().optional(),
})

export const UpdateOrderSchema = z.object({
  number: z.string().min(1).optional(),
  requestedShipDate: z.string().datetime().optional(),
  billTo: z.any().optional(),
  shipTo: z.any().optional(),
})

export const CreateOrderLineSchema = z.object({
  orderId: z.string().uuid(),
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  itemIdAcu: z.string().min(1),
})

// Invoice schemas
export const CreateInvoiceSchema = z.object({
  orderId: z.string().uuid(),
  number: z.string().min(1),
  amount: z.number().positive(),
  balance: z.number().min(0),
  dueDate: z.string().datetime(),
  status: InvoiceStatusSchema.default('PENDING'),
})

export const UpdateInvoiceSchema = z.object({
  number: z.string().min(1).optional(),
  amount: z.number().positive().optional(),
  balance: z.number().min(0).optional(),
  dueDate: z.string().datetime().optional(),
  status: InvoiceStatusSchema.optional(),
})

// Email schemas
export const CreateEmailMessageSchema = z.object({
  relatedType: EmailRelatedTypeSchema,
  relatedId: z.string().uuid(),
  direction: EmailDirectionSchema,
  subject: z.string().min(1),
  bodyHtml: z.string().optional(),
  bodyText: z.string().optional(),
  messageId: z.string().min(1),
  references: z.string().optional(),
  fromEmail: z.string().email(),
  toEmail: z.string().email(),
  providerMeta: z.any().optional(),
  attachments: z.any().optional(),
})

// Error log schemas
export const CreateErrorLogSchema = z.object({
  relatedType: z.string().optional(),
  relatedId: z.string().uuid().optional(),
  stage: z.string().min(1),
  userFriendly: z.string().min(1),
  raw: z.string().min(1),
  retryable: z.boolean().default(false),
  payload: z.any().optional(),
})

// User schemas
export const CreateUserSchema = z.object({
  email: z.string().email(),
  role: UserRoleSchema,
  brandScope: z.array(BrandSchema).min(1),
})

export const UpdateUserSchema = z.object({
  email: z.string().email().optional(),
  role: UserRoleSchema.optional(),
  brandScope: z.array(BrandSchema).optional(),
})

// Query schemas
export const PaginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
})

export const LeadFiltersSchema = z.object({
  brand: BrandSchema.optional(),
  status: LeadStatusSchema.optional(),
  search: z.string().optional(),
  dataSource: DataSourceSchema.optional(),
  marketSegment: MarketSegmentSchema.optional(),
  contactRole: ContactRoleSchema.optional(),
}).merge(PaginationSchema)

export const AccountFiltersSchema = z.object({
  brand: BrandSchema.optional(),
  type: AccountTypeSchema.optional(),
  search: z.string().optional(),
}).merge(PaginationSchema)

export const OpportunityFiltersSchema = z.object({
  brand: BrandSchema.optional(),
  stage: OpportunityStageSchema.optional(),
  search: z.string().optional(),
}).merge(PaginationSchema)

export const QuoteFiltersSchema = z.object({
  brand: BrandSchema.optional(),
  syncStatus: SyncStatusSchema.optional(),
  search: z.string().optional(),
}).merge(PaginationSchema)

export const OrderFiltersSchema = z.object({
  brand: BrandSchema.optional(),
  syncStatus: SyncStatusSchema.optional(),
  search: z.string().optional(),
}).merge(PaginationSchema)









