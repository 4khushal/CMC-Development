import { acumaticaClient } from './acumatica'

export class CustomerSyncService {
  static async syncAccountToAcumatica(account: any) {
    try {
      console.log('Syncing account to Acumatica:', account)

      // Generate a unique Customer ID for Acumatica
      const customerId = `C${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`

      // Minimal payload based on working examples
      const customerPayload = {
        CustomerID: { value: customerId },
        CustomerName: { value: account.name },
        Status: { value: 'Active' },
        CurrencyID: { value: 'USD' },
        TaxZone: { value: 'AVALARA' },
        Terms: { value: 'PREPAY' },
        Branch: { value: account.primaryBrand || 'PU' },
        
        // Main Contact
        MainContact: {
          ContactID: { value: `${customerId}-CONTACT` },
          Email: { value: account.email || 'noreply@example.com' },
          Phone1: { value: account.phone || '' },
          FirstName: { value: account.name.split(' ')[0] || 'Contact' },
          LastName: { value: account.name.split(' ').slice(1).join(' ') || 'Contact' },
          CompanyName: { value: account.name }
        },
        
        // Disable email notifications
        SendInvoicesbyEmail: { value: false },
        SendStatementsbyEmail: { value: false },
        SendDunningLettersbyEmail: { value: false }
      }

      console.log('Sending customer payload to Acumatica:', JSON.stringify(customerPayload, null, 2))
      const result = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'PUT', customerPayload)
      console.log('Acumatica response:', JSON.stringify(result, null, 2))

      if (result && result.CustomerID) {
        return {
          id: result.id,
          customerId: result.CustomerID.value,
          acumaticaId: result.id,
          success: true
        }
      } else {
        throw new Error('Failed to create customer in Acumatica - no CustomerID returned')
      }
    } catch (error) {
      console.error('Error syncing account to Acumatica:', error)
      throw error
    }
  }

  static async updateAccountInAcumatica(account: any) {
    try {
      console.log('Updating account in Acumatica:', account)

      if (!account.customerId) {
        throw new Error('No Customer ID found for account')
      }

      // Map account data to Acumatica customer format
      const customerPayload = {
        CustomerID: { value: account.customerId },
        CustomerName: { value: account.name },
        Status: { value: 'Active' },
        CurrencyID: { value: 'USD' },
        TaxZone: { value: account.taxZone || 'AVALARA' },
        TaxRegistrationID: { value: account.taxRegistrationId || '' },
        Branch: { value: account.primaryBrand || 'PU' },
        
        // Additional customer information
        WebSite: { value: account.website || '' },
        Note: { value: account.description || '' },
        
        // Industry and business information
        Industry: { value: account.industry || '' },
        AnnualRevenue: { value: account.annualRevenue || 0 },
        EmployeeCount: { value: account.employeeCount || 0 },

        // Enable address overrides
        BillingContactOverride: { value: true },
        ShippingContactOverride: { value: true },

        // Billing Contact Address
        BillingContact: {
          Address: {
            AddressLine1: { value: account.address || '' },
            City: { value: account.city || '' },
            Country: { value: account.country || 'US' },
            PostalCode: { value: account.zipCode || '' },
            State: { value: account.state || '' }
          }
        },

        // Shipping Contact Address (same as billing)
        ShippingContact: {
          Address: {
            AddressLine1: { value: account.address || '' },
            City: { value: account.city || '' },
            Country: { value: account.country || 'US' },
            PostalCode: { value: account.zipCode || '' },
            State: { value: account.state || '' }
          }
        },

        // Primary Contact
        MainContact: {
          BusinessName: { value: account.name },
          Attention: { value: 'Primary Contact' },
          Email: { value: account.email || 'noreply@example.com' },
          Phone1: { value: account.phone || '' },
          Phone1Type: { value: 'Business 1' },
          WebSite: { value: account.website || '' }
        },

        // Disable email notifications to avoid validation errors
        SendStatementsbyEmail: { value: false },
        SendInvoicesbyEmail: { value: false },
        SendDunningLettersbyEmail: { value: false }
      }

      console.log('Sending customer update payload to Acumatica:', JSON.stringify(customerPayload, null, 2))
      const result = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'PUT', customerPayload)
      console.log('Acumatica update response:', JSON.stringify(result, null, 2))

      if (result && result.CustomerID) {
        return {
          id: result.id,
          customerId: result.CustomerID.value,
          acumaticaId: result.id,
          success: true
        }
      } else {
        throw new Error('Failed to update customer in Acumatica - no CustomerID returned')
      }
    } catch (error) {
      console.error('Error updating account in Acumatica:', error)
      throw error
    }
  }
}
