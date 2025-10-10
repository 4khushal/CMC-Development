import { PrismaClient, Lead } from '@prisma/client'
import { logger } from './logger'

const prisma = new PrismaClient()

export interface DedupeResult {
  isDuplicate: boolean
  existingLead?: Lead
  confidence: number
  reason: string
}

export async function dedupeLead(leadData: {
  email?: string
  phone?: string
  company?: string
  firstName: string
  lastName: string
}): Promise<DedupeResult> {
  const { email, phone, company, firstName, lastName } = leadData

  // Exact email match
  if (email) {
    const existingByEmail = await prisma.lead.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } }
    })

    if (existingByEmail) {
      return {
        isDuplicate: true,
        existingLead: existingByEmail,
        confidence: 1.0,
        reason: 'Exact email match'
      }
    }
  }

  // Exact phone match
  if (phone) {
    const existingByPhone = await prisma.lead.findFirst({
      where: { phone: { equals: phone, mode: 'insensitive' } }
    })

    if (existingByPhone) {
      return {
        isDuplicate: true,
        existingLead: existingByPhone,
        confidence: 0.9,
        reason: 'Exact phone match'
      }
    }
  }

  // Phone + company fuzzy match
  if (phone && company) {
    const existingByPhoneCompany = await prisma.lead.findFirst({
      where: {
        phone: { equals: phone, mode: 'insensitive' },
        company: { not: null }
      }
    })

    if (existingByPhoneCompany && existingByPhoneCompany.company) {
      const similarity = calculateStringSimilarity(
        company.toLowerCase(),
        existingByPhoneCompany.company.toLowerCase()
      )

      if (similarity > 0.8) {
        return {
          isDuplicate: true,
          existingLead: existingByPhoneCompany,
          confidence: 0.7 + (similarity * 0.2), // 0.7-0.9 range
          reason: `Phone + company fuzzy match (${Math.round(similarity * 100)}% similarity)`
        }
      }
    }
  }

  // Name + company fuzzy match (lower confidence)
  if (company) {
    const existingByNameCompany = await prisma.lead.findFirst({
      where: {
        company: { not: null },
        firstName: { equals: firstName, mode: 'insensitive' },
        lastName: { equals: lastName, mode: 'insensitive' }
      }
    })

    if (existingByNameCompany && existingByNameCompany.company) {
      const similarity = calculateStringSimilarity(
        company.toLowerCase(),
        existingByNameCompany.company.toLowerCase()
      )

      if (similarity > 0.9) {
        return {
          isDuplicate: true,
          existingLead: existingByNameCompany,
          confidence: 0.5 + (similarity * 0.3), // 0.5-0.8 range
          reason: `Name + company fuzzy match (${Math.round(similarity * 100)}% similarity)`
        }
      }
    }
  }

  return {
    isDuplicate: false,
    confidence: 0,
    reason: 'No duplicates found'
  }
}

export async function updateLeadScore(leadId: string): Promise<number> {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: {
      convertedAccount: true,
      convertedContact: true,
      convertedOpportunity: true
    }
  })

  if (!lead) {
    return 0
  }

  let score = 0

  // Base score from data completeness
  if (lead.email) score += 10
  if (lead.phone) score += 10
  if (lead.company) score += 10
  if (lead.productInterest) score += 15
  if (lead.contactRole) score += 10
  if (lead.marketSegment) score += 10
  if (lead.qualificationNotes) score += 15

  // Engagement scoring
  if (lead.status === 'QUALIFIED') score += 20
  else if (lead.status === 'WORKING') score += 15
  else if (lead.status === 'NURTURE') score += 10

  // Conversion bonus
  if (lead.convertedAccountId) score += 30
  if (lead.convertedContactId) score += 20
  if (lead.convertedOpportunityId) score += 25

  // Data source scoring
  switch (lead.dataSource) {
    case 'WEBSITE':
      score += 20
      break
    case 'REFERRAL':
      score += 25
      break
    case 'GOOGLE':
    case 'META':
      score += 15
      break
    case 'BIGCOMMERCE':
      score += 10
      break
    case 'OTHER':
      score += 5
      break
  }

  // Market segment scoring
  switch (lead.marketSegment) {
    case 'COMMERCIAL':
      score += 15
      break
    case 'HOSPITALITY':
      score += 10
      break
    case 'RESIDENTIAL':
      score += 5
      break
    case 'PUBLIC':
      score += 8
      break
  }

  // Cap at 100
  score = Math.min(score, 100)

  await prisma.lead.update({
    where: { id: leadId },
    data: { leadScore: score }
  })

  return score
}

function calculateStringSimilarity(str1: string, str2: string): number {
  // Simple Levenshtein distance-based similarity
  const longer = str1.length > str2.length ? str1 : str2
  const shorter = str1.length > str2.length ? str2 : str1

  if (longer.length === 0) {
    return 1.0
  }

  const distance = levenshteinDistance(longer, shorter)
  return (longer.length - distance) / longer.length
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix = []

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i]
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        )
      }
    }
  }

  return matrix[str2.length][str1.length]
}









