public class AcumaticaAccountClass {
    
    // Constants
    private static final String ACUMATICA_BASEURL = Acumatica_Integration__c.getInstance().Base_URL__c;
    
    // To store API Token for reuse across calls
    private static String apiToken;
    
    // Fetch the API token once and reuse it throughout the class
    private static String GetAPIToken() {
        if (apiToken == null) {
            Carls_Token__c tokenRecord = [SELECT Carls_Token_Value__c FROM Carls_Token__c LIMIT 1];
            apiToken = tokenRecord != null ? tokenRecord.Carls_Token_Value__c : null;
        }
        return apiToken;
    }
    
    // Helper method to make HTTP requests
    public static HttpResponse makeHttpRequest(String endpoint, String method, String token, String payload) {
        HttpRequest req = new HttpRequest();
        req.setEndpoint(endpoint);
        req.setMethod(method);
        req.setTimeout(120000); // Set the timeout to 120 seconds (2 minutes)
        
        req.setHeader('Authorization', 'Bearer ' + token);
        req.setHeader('Content-Type', 'application/json');
        req.setBody(payload);
        
        Http http = new Http();
        return http.send(req);
    }
    
    // Helper method to extract relevant error messages from Acumatica's API response
    public static String extractRelevantErrorMessage(String responseBody) {
        String errorMessage = 'An error occurred during the update.';
        
        if (responseBody.contains('Country')) {
            errorMessage += ' Invalid Country.';
        }
        
        if (responseBody.contains('PostalCode')) {
            errorMessage += ' Invalid Postal Code.';
        }
        
        if (responseBody.contains('error')) {
            // Try to extract a specific error message
            try {
                Map<String, Object> errorMap = (Map<String, Object>) JSON.deserializeUntyped(responseBody);
                if (errorMap.containsKey('error')) {
                    errorMessage += ' ' + (String) errorMap.get('error');
                }
            } catch (Exception e) {
                System.debug('Failed to parse error response: ' + e.getMessage());
            }
        }
        
        return errorMessage.trim();
    }
    
    @future(callout=true)
    public static void Insert_Account(String jsonString) {
        List<Account> accountList = (List<Account>) JSON.deserialize(jsonString, List<Account>.class);
        
        if (accountList.isEmpty()) {
            System.debug('No Account data in the provided JSON.');
            return;
        }
        
        Account account = accountList[0];
        String token = [SELECT ID, Carls_Token_Value__c FROM Carls_Token__c LIMIT 1]?.Carls_Token_Value__c;
        
        // Determine the email to use for the account
        String accountEmail = String.isNotBlank(account.Main_Contact_Email__c) ? account.Main_Contact_Email__c : '';
        if (String.isBlank(accountEmail)) {
            List<Contact> contactList = [SELECT Email FROM Contact WHERE AccountId = :account.Id LIMIT 1];
            if (!contactList.isEmpty()) {
                accountEmail = contactList[0].Email;
            }
        }
        
        // Determine the phone to use for the account
        String accountPhone = String.isNotBlank(account.Phone) ? account.Phone : '';
        
        System.debug('Inserting/Updating Account in Acumatica');
        
        // Construct the payload for the request
         String payload = '{' +
        '"Status": { "value": "Active" },' +
        '"IsValidated": { "value": "true" },' +
        '"CustomerName": { "value": "' + account.Name + '" },' +
        '"SendInvoicesbyEmail": { "value": false },' +
        '"SendStatementsbyEmail": { "value": false },' +
        '"AddressLine1": {"value": "' + account.BillingStreet + '"},' +
        '"City": {"value": "' + account.BillingCity + '"},' +
        '"Country": {"value": "' + account.BillingCountryCode + '"},' +
        '"PostalCode": {"value": "' + account.BillingPostalCode + '"},' +
        '"State": {"value": "' + account.BillingState + '"},' +
        '"EMail": { "value": "' + accountEmail + '" },' +
        '"Phone": { "value": "' + accountPhone + '" },' +
        '"Salespersons": [{' +
        '"SalespersonID": {"value": "' + account.Sales_Person_ID__c + '"}' +
        '}]' +
        '}';
        
        
        
        // Make the HTTP request
        try {
            HttpResponse responseInsert = makeHttpRequest(ACUMATICA_BASEURL + 'entity/Salesforce/20.200.001/Customer', 'PUT', token, payload);
            
            if (responseInsert.getStatusCode() == 200) {
                // Parse the response to get Customer ID from Acumatica and update Salesforce Account record
                Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(responseInsert.getBody());
                String customerId = (String) ((Map<String, Object>) responseMap.get('CustomerID')).get('value');
                
                // Update Account with the Customer ID from Acumatica (store as text)
                Account accToUpdate = [SELECT Id, Customer_ID__c FROM Account WHERE Id = :account.Id LIMIT 1];
                accToUpdate.Customer_ID__c = customerId; // Store the external ID as text
                update accToUpdate;
                
                System.debug('Customer ID Updated: ' + customerId);
            } else {
                // Log the error in Error_Log__c
                String errorResponse = extractRelevantErrorMessage(responseInsert.getBody());
                account.Error_Log__c = errorResponse;
                            system.debug('error before update'+account.Error_Log__c);

                update account;
                
                System.debug('Error while inserting/updating Account: ' + responseInsert.getBody());
            }
        } catch (Exception e) {
            // Log exception in Error_Log__c
            account.Error_Log__c = 'Exception during Account insertion: ' + e.getMessage();
            system.debug('error before update'+account.Error_Log__c);
            update account;
            
            System.debug('Exception: ' + e.getMessage());
        }
    }
    
    @future(callout=true)
    public static void Update_Account(String payload) {
        // Deserialize the payload, which includes both the account data and the isSalesPersonChanged flag
        Map<String, Object> payloadMap = (Map<String, Object>) JSON.deserializeUntyped(payload);
        
        
        // Extract account data and flag from the payload
        String jsonString = (String) payloadMap.get('accountData');
        Boolean isSalesPersonChanged = (Boolean) payloadMap.get('isSalesPersonChanged');
        
        // Deserialize account list from JSON
        List<Account> accountList = (List<Account>) JSON.deserialize(jsonString, List<Account>.class);
        
        if (accountList.isEmpty()) {
            System.debug('No Account data in the provided JSON.');
            return;
        }
        
        // Process each account in the list
        for (Account account : accountList) {
            String token = [SELECT ID, Carls_Token_Value__c FROM Carls_Token__c LIMIT 1]?.Carls_Token_Value__c;
            
            // Sanitize AddressLine1 to remove any new line or carriage return characters
            String sanitizedAddressLine1 = account.BillingStreet != null ? account.BillingStreet.replaceAll('[\\r\\n]+', ' ') : '';
            
            // Determine the email to use for the account
            String accountEmail = String.isNotBlank(account.Main_Contact_Email__c) ? account.Main_Contact_Email__c : '';
            if (String.isBlank(accountEmail)) {
                List<Contact> contactList = [SELECT Email FROM Contact WHERE AccountId = :account.Id LIMIT 1];
                if (!contactList.isEmpty()) {
                    accountEmail = contactList[0].Email;
                }
            }
            
            // Determine the phone to use for the account
            String accountPhone = String.isNotBlank(account.Phone) ? account.Phone : '';
            system.debug('account phone'+accountPhone);
            // Construct the payload for updating the account in Acumatica
            String payloadAcumatica = '{' +
                '"CustomerID": { "value": "' + account.Customer_ID__c + '" },' +
                //'"IsValidated": { "value": "true" },' +
                '"CustomerName": { "value": "' + account.Name + '" },' +
                '"AddressLine1": {"value": "' + sanitizedAddressLine1 + '"},' +
                '"City": {"value": "' + account.BillingCity + '"},' +
                '"Country": {"value": "' + account.BillingCountryCode + '"},' +
                '"PostalCode": {"value": "' + account.BillingPostalCode + '"},' +
                '"State": {"value": "' + account.BillingState + '"},' +
                '"EMail": { "value": "' + accountEmail + '" },' +
                '"Phone": { "value": "' + accountPhone + '" },';
            
            
            
            // Add SalespersonID if SalesPerson has changed
            if (isSalesPersonChanged) {
                String salespersonID = String.isNotBlank(account.Sales_Person_ID__c) ? account.Sales_Person_ID__c : 'CMC-BM'; // Default if blank
                payloadAcumatica += '"Salespersons": [{"SalespersonID": {"value": "' + salespersonID + '"}, "Default": {"value": true}}],';
            }
            
            // Close the payload
            payloadAcumatica += '"Status": { "value": "Active" } }';
            
            try {
                // Make the HTTP request to update the account in Acumatica
                HttpResponse responseUpdate = makeHttpRequest(ACUMATICA_BASEURL + 'entity/Salesforce/20.200.001/Customer', 'PUT', token, payloadAcumatica);
                
                // Handle response
                if (responseUpdate.getStatusCode() == 200) {
                    System.debug('Account successfully updated in Acumatica.');
                    
                    // Clear the error log if the update succeeds
                    account.Error_Log__c = null;
                    update account;
                } else {
                    // Log the error in Error_Log__c
                    String errorResponse = extractRelevantErrorMessage(responseUpdate.getBody());
                    account.Error_Log__c = errorResponse;
                    update account;
                    
                    System.debug('Error updating Account: ' + responseUpdate.getBody());
                }
            } catch (Exception e) {
                // Log exception in Error_Log__c
                account.Error_Log__c = 'Exception during Account update: ' + e.getMessage();
                update account;
                
                System.debug('Exception: ' + e.getMessage());
            }
        }
    }
    
    
}