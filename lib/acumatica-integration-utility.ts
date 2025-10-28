export class AcumaticaIntegrationUtility {
  // Acumatica endpoint constants
  public static readonly ACUMATICA_ENDPOINT = '/entity/'
  public static readonly DEFAULT_ENDPOINT = 'Default/20.200.001/'
  public static readonly SALESFORCE_ENDPOINT = 'Salesforce/20.200.001/'
  
  // Sales Order endpoints
  public static readonly SALES_ORDER_DEFAULT = `${AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT}${AcumaticaIntegrationUtility.DEFAULT_ENDPOINT}SalesOrder`
  public static readonly SALES_ORDER_SALESFORCE = `${AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT}${AcumaticaIntegrationUtility.SALESFORCE_ENDPOINT}SalesOrder`
  
  // Customer endpoints
  public static readonly CUSTOMER_DEFAULT = `${AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT}${AcumaticaIntegrationUtility.DEFAULT_ENDPOINT}Customer`
  public static readonly CUSTOMER_SALESFORCE = `${AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT}${AcumaticaIntegrationUtility.SALESFORCE_ENDPOINT}Customer`
  
  // Inventory endpoints
  public static readonly INVENTORY_DEFAULT = `${AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT}${AcumaticaIntegrationUtility.DEFAULT_ENDPOINT}InventoryItem`
  public static readonly INVENTORY_SALESFORCE = `${AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT}${AcumaticaIntegrationUtility.SALESFORCE_ENDPOINT}InventoryItem`
  
  // Authentication endpoints
  public static readonly AUTH_TOKEN = '/identity/connect/token'
  public static readonly LOGIN_DEFAULT = '/entity/Default/20.200.001/Login'
  public static readonly LOGIN_SALESFORCE = '/entity/Salesforce/20.200.001/Login'
  public static readonly LOGOUT_DEFAULT = '/entity/Default/20.200.001/Logout'
  public static readonly LOGOUT_SALESFORCE = '/entity/Salesforce/20.200.001/Logout'
  
  // Quote specific endpoints
  public static readonly QUOTE_DEFAULT = `${AcumaticaIntegrationUtility.SALES_ORDER_DEFAULT}?$filter=OrderType eq 'QT'`
  public static readonly QUOTE_SALESFORCE = `${AcumaticaIntegrationUtility.SALES_ORDER_SALESFORCE}?$filter=OrderType eq 'QT'`
  
  /**
   * Get the appropriate Sales Order endpoint based on the tenant
   * @param useSalesforce - Whether to use Salesforce endpoint
   * @returns The appropriate Sales Order endpoint
   */
  public static getSalesOrderEndpoint(useSalesforce: boolean = false): string {
    return useSalesforce ? this.SALES_ORDER_SALESFORCE : this.SALES_ORDER_DEFAULT
  }
  
  /**
   * Get the appropriate Customer endpoint based on the tenant
   * @param useSalesforce - Whether to use Salesforce endpoint
   * @returns The appropriate Customer endpoint
   */
  public static getCustomerEndpoint(useSalesforce: boolean = false): string {
    return useSalesforce ? this.CUSTOMER_SALESFORCE : this.CUSTOMER_DEFAULT
  }
  
  /**
   * Get the appropriate Inventory endpoint based on the tenant
   * @param useSalesforce - Whether to use Salesforce endpoint
   * @returns The appropriate Inventory endpoint
   */
  public static getInventoryEndpoint(useSalesforce: boolean = false): string {
    return useSalesforce ? this.INVENTORY_SALESFORCE : this.INVENTORY_DEFAULT
  }
  
  /**
   * Get the appropriate Quote endpoint based on the tenant
   * @param useSalesforce - Whether to use Salesforce endpoint
   * @returns The appropriate Quote endpoint
   */
  public static getQuoteEndpoint(useSalesforce: boolean = false): string {
    return useSalesforce ? this.QUOTE_SALESFORCE : this.QUOTE_DEFAULT
  }
  
  /**
   * Get the appropriate Login endpoint based on the tenant
   * @param useSalesforce - Whether to use Salesforce endpoint
   * @returns The appropriate Login endpoint
   */
  public static getLoginEndpoint(useSalesforce: boolean = false): string {
    return useSalesforce ? this.LOGIN_SALESFORCE : this.LOGIN_DEFAULT
  }
  
  /**
   * Get the appropriate Logout endpoint based on the tenant
   * @param useSalesforce - Whether to use Salesforce endpoint
   * @returns The appropriate Logout endpoint
   */
  public static getLogoutEndpoint(useSalesforce: boolean = false): string {
    return useSalesforce ? this.LOGOUT_SALESFORCE : this.LOGOUT_DEFAULT
  }
  
  /**
   * Build a complete endpoint URL with query parameters
   * @param baseEndpoint - The base endpoint
   * @param queryParams - Query parameters to append
   * @returns Complete endpoint URL
   */
  public static buildEndpointWithQuery(baseEndpoint: string, queryParams: Record<string, string>): string {
    const url = new URL(baseEndpoint, 'https://example.com') // Base URL doesn't matter for path building
    Object.entries(queryParams).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })
    return url.pathname + url.search
  }
  
  /**
   * Check if an error response indicates a validation error
   * @param errorText - The error text from Acumatica
   * @returns True if it's a validation error
   */
  public static isValidationError(errorText: string): boolean {
    return errorText.includes('doesn\'t match the required expression') ||
           errorText.includes('validation') ||
           errorText.includes('required field') ||
           errorText.includes('invalid format')
  }
  
  /**
   * Check if an error response indicates a login limit error
   * @param errorText - The error text from Acumatica
   * @returns True if it's a login limit error
   */
  public static isLoginLimitError(errorText: string): boolean {
    return errorText.includes('API Login Limit') ||
           errorText.includes('Login Limit') ||
           errorText.includes('PXException: API Login Limit')
  }
  
  /**
   * Extract quote ID from Acumatica error response
   * @param errorText - The error text from Acumatica
   * @returns The quote ID if found, null otherwise
   */
  public static extractQuoteIdFromError(errorText: string): string | null {
    const match = errorText.match(/"id":"([^"]+)"/)
    return match ? match[1] : null
  }
  
  /**
   * Extract quote number from Acumatica error response
   * @param errorText - The error text from Acumatica
   * @returns The quote number if found, null otherwise
   */
  public static extractQuoteNumberFromError(errorText: string): string | null {
    const orderNbrMatch = errorText.match(/"OrderNbr":\s*{\s*"value":\s*"([^"]+)"/)
    const quoteNbrMatch = errorText.match(/"QuoteNbr":\s*{\s*"value":\s*"([^"]+)"/)
    return orderNbrMatch?.[1] || quoteNbrMatch?.[1] || null
  }
  
  /**
   * Extract quote status from Acumatica error response
   * @param errorText - The error text from Acumatica
   * @returns The quote status if found, 'On Hold' otherwise
   */
  public static extractQuoteStatusFromError(errorText: string): string {
    const statusMatch = errorText.match(/"Status":\s*{\s*"value":\s*"([^"]+)"/)
    return statusMatch?.[1] || 'On Hold'
  }
}
