// Salesforce-like ID generator for products
// Generates IDs in the format: 01t + 8 random chars + 1 checksum = 12 total

const ALPHANUMERIC_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
const ID_PREFIX = '01t'
const ID_LENGTH = 12 // 3 (prefix) + 8 (random) + 1 (checksum)

function generateRandomAlphanumeric(length: number): string {
  let result = ''
  for (let i = 0; i < length; i++) {
    result += ALPHANUMERIC_CHARS.charAt(Math.floor(Math.random() * ALPHANUMERIC_CHARS.length))
  }
  return result
}

// Simple checksum generation (can be enhanced for true Salesforce checksum logic)
function generateChecksum(input: string): string {
  let sum = 0
  for (let i = 0; i < input.length; i++) {
    sum += input.charCodeAt(i)
  }
  return ALPHANUMERIC_CHARS.charAt(sum % ALPHANUMERIC_CHARS.length)
}

export function generateProductId(): string {
  const randomPart = generateRandomAlphanumeric(8)
  const checksum = generateChecksum(ID_PREFIX + randomPart)
  return ID_PREFIX + randomPart + checksum
}

export function isValidProductId(id: string): boolean {
  if (!id || typeof id !== 'string' || id.length !== ID_LENGTH) {
    return false
  }
  if (!id.startsWith(ID_PREFIX)) {
    return false
  }
  // Basic check for alphanumeric characters
  const alphanumericRegex = new RegExp(`^${ID_PREFIX}[${ALPHANUMERIC_CHARS}]{${ID_LENGTH - ID_PREFIX.length}}$`)
  return alphanumericRegex.test(id)
}
