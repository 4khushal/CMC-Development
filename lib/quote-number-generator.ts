import { persistentMockStore } from './persistent-mock-store'

/**
 * Generates a unique quote number with QT690 prefix and numeric sequence
 * Format: QT690 followed by 3-digit number (e.g., QT690000, QT690001)
 */
export async function generateQuoteNumber(): Promise<string> {
  try {
    // Get all quotes from persistent mock store
    const quotes = persistentMockStore.quotes.getAll()

    let nextNumber = 0 // Start from QT690000

    if (quotes && quotes.length > 0) {
      // Find the highest QT690 number from all quotes
      let highestQT690Number = -1
      
      for (const quote of quotes) {
        const match = quote.number.match(/^QT690(\d+)$/)
        if (match) {
          const number = parseInt(match[1], 10)
          if (number > highestQT690Number) {
            highestQT690Number = number
          }
        }
      }
      
      if (highestQT690Number >= 0) {
        nextNumber = highestQT690Number + 1
      }
    }

    // Ensure the number is 3 digits (QT690 + 3 digits = 6 total)
    const paddedNumber = nextNumber.toString().padStart(3, '0')
    const quoteNumber = `QT690${paddedNumber}`
    
    console.log(`[QUOTE_NUMBER] Generated quote number: ${quoteNumber} (next number: ${nextNumber})`)
    return quoteNumber
  } catch (error) {
    console.error('Error generating quote number:', error)
    return generateFallbackQuoteNumber()
  }
}

/**
 * Fallback quote number generation using timestamp
 * Used when database query fails
 */
function generateFallbackQuoteNumber(): string {
  const timestamp = Date.now()
  // Use last 3 digits of timestamp for QT690 prefix
  const number = (timestamp % 1000)
  return `QT690${number.toString().padStart(3, '0')}`
}

/**
 * Validates if a quote number follows the correct format
 * @param quoteNumber - The quote number to validate
 * @returns true if valid, false otherwise
 */
export function isValidQuoteNumber(quoteNumber: string): boolean {
  const pattern = /^QT690\d{3}$/
  return pattern.test(quoteNumber)
}
