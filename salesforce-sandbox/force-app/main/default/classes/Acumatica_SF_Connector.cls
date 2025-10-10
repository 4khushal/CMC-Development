public class Acumatica_SF_Connector {
    @future(callout = true)
    public static void Login() {
        String token = '';
        try {
            Http http = new Http();
            HttpRequest HttpReq = new HttpRequest();
            
            Acumatica_Integration__c AccSettings = Acumatica_Integration__c.getInstance();
            
            String endpoint = AccSettings.Base_URL__c + 'identity/connect/token';
            System.debug('Endpoint: ' + endpoint);
            
            HttpReq.setEndpoint(endpoint);
            HttpReq.setMethod('POST');
            HttpReq.setHeader('Content-Type', 'application/x-www-form-urlencoded');
            
            String requestBody = 'grant_type=' + AccSettings.Grant_Type__c +
                '&username=' + AccSettings.Accumatica_Username__c + 
                '&password=' + AccSettings.Accumatica_Password__c + 
                '&client_id=' + AccSettings.Client_ID__c +
                '&client_secret=' + AccSettings.Client_Secret__c +
                '&scope=' + AccSettings.Scope__c;
            
            System.debug('Request Body: ' + requestBody);
            HttpReq.setBody(requestBody);
            
            HttpResponse response = http.send(HttpReq);
            
            System.debug('Response Status Code: ' + response.getStatusCode());
            System.debug('Response Body: ' + response.getBody());
            
            if (response.getStatusCode() == 200) {
                Map<String, Object> newMap = (Map<String, Object>) JSON.deserializeUntyped(response.getBody());
                token = String.valueOf(newMap.get('access_token'));
                System.debug('Access Token: ' + token);
                List<Carls_Token__c> tokenRecords = [SELECT Id, Carls_Token_Value__c FROM Carls_Token__c LIMIT 1];
                Carls_Token__c CarlsToken = tokenRecords[0];
                CarlsToken.Carls_Token_Value__c = token;
                update CarlsToken;
                System.debug('Token updated successfully.');
                
            } else {
                System.debug('Error: HTTP Callout failed with status code ' + response.getStatusCode());
            }
        } catch (Exception e) {
            System.debug('Error during Acumatica login: ' + e.getMessage());
        }
        //return token;
    }
 
}