import { acumaticaClient } from './acumatica'

export class CustomerSyncService {
  static async syncAccountToAcumatica(account: any) {
    try {
      console.log('Syncing account to Acumatica:', account)

      // Generate a unique Customer ID for Acumatica
      const customerId = `C${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`

      // Get address data (prioritize new structured fields, fallback to legacy)
      const billingAddress = account.billingAddress || {
        street: account.address || '',
        city: account.city || '',
        state: account.state || '',
        zipCode: account.zipCode || '',
        country: account.country || 'US'
      }
      
      const shippingAddress = account.shippingAddress || billingAddress

      // Complete payload with address information
      const customerPayload = {
        CustomerID: { value: customerId },
        CustomerName: { value: account.name },
        Status: { value: 'Active' },
        CurrencyID: { value: 'USD' },
        TaxZone: { value: account.taxZone || 'AVALARA' },
        TaxRegistrationID: { value: account.taxRegistrationId || '' },
        Terms: { value: 'PREPAY' },
        Branch: { value: account.branch || account.primaryBrand || 'PU' },
        
        // Additional customer information
        WebSite: { value: account.website || '' },
        Note: { value: typeof account.description === 'string' ? account.description : JSON.stringify(account.description || '') },
        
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
            AddressLine1: { value: billingAddress.street || '' },
            AddressLine2: { value: billingAddress.address2 || '' },
            City: { value: billingAddress.city || '' },
            CountryID: { value: billingAddress.country || 'US' },
            PostalCode: { value: billingAddress.zipCode || '' },
            State: { value: billingAddress.state || '' }
          }
        },

        // Shipping Contact Address
        ShippingContact: {
          Address: {
            AddressLine1: { value: shippingAddress.street || '' },
            AddressLine2: { value: shippingAddress.address2 || '' },
            City: { value: shippingAddress.city || '' },
            CountryID: { value: shippingAddress.country || 'US' },
            PostalCode: { value: shippingAddress.zipCode || '' },
            State: { value: shippingAddress.state || '' }
          }
        },
        
        // Main Contact
        MainContact: {
          ContactID: { value: `${customerId}-CONTACT` },
          BusinessName: { value: account.name },
          Attention: { value: 'Primary Contact' },
          Email: { value: account.email || 'noreply@example.com' },
          Phone1: { value: account.phone || '' },
          Phone1Type: { value: 'Business 1' },
          WebSite: { value: account.website || '' }
        },
        
        // Disable email notifications
        SendInvoicesbyEmail: { value: false },
        SendStatementsbyEmail: { value: false },
        SendDunningLettersbyEmail: { value: false }
      }

      console.log('Sending customer payload to Acumatica:', JSON.stringify(customerPayload, null, 2))
      
      // Try Default endpoint first, then CBEndpoint if needed
      let result
      try {
        result = await acumaticaClient.makeRequest('/entity/Default/20.200.001/Customer', 'PUT', customerPayload)
        console.log('Acumatica response (Default endpoint):', JSON.stringify(result, null, 2))
      } catch (error) {
        console.warn('Default endpoint failed, trying CBEndpoint:', error)
        result = await acumaticaClient.makeRequest('/entity/CBEndpoint/20.200.001/Customer', 'PUT', customerPayload)
        console.log('Acumatica response (CBEndpoint):', JSON.stringify(result, null, 2))
      }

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

      // Get address data (prioritize new structured fields, fallback to legacy)
      const billingAddress = account.billingAddress || {
        street: account.address || '',
        city: account.city || '',
        state: account.state || '',
        zipCode: account.zipCode || '',
        country: account.country || 'US'
      }
      
      const shippingAddress = account.shippingAddress || billingAddress

      // Map account data to Acumatica customer format
      const customerPayload = {
        CustomerID: { value: account.customerId },
        CustomerName: { value: account.name },
        Status: { value: 'Active' },
        CurrencyID: { value: 'USD' },
        TaxZone: { value: account.taxZone || 'AVALARA' },
        TaxRegistrationID: { value: account.taxRegistrationId || '' },
        Branch: { value: account.branch || account.primaryBrand || 'PU' },
        
        // Additional customer information
        WebSite: { value: account.website || '' },
        Note: { value: typeof account.description === 'string' ? account.description : JSON.stringify(account.description || '') },
        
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
            AddressLine1: { value: billingAddress.street || '' },
            AddressLine2: { value: billingAddress.address2 || '' },
            City: { value: billingAddress.city || '' },
            CountryID: { value: billingAddress.country || 'US' },
            PostalCode: { value: billingAddress.zipCode || '' },
            State: { value: billingAddress.state || '' }
          }
        },

        // Shipping Contact Address
        ShippingContact: {
          Address: {
            AddressLine1: { value: shippingAddress.street || '' },
            AddressLine2: { value: shippingAddress.address2 || '' },
            City: { value: shippingAddress.city || '' },
            CountryID: { value: shippingAddress.country || 'US' },
            PostalCode: { value: shippingAddress.zipCode || '' },
            State: { value: shippingAddress.state || '' }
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
      const result = await acumaticaClient.makeRequest('/entity/CBEndpoint/20.200.001/Customer', 'PUT', customerPayload)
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
