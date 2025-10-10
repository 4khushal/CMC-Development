public class SalesforceToMarketingCloudToken {
    
    @future(callout = true)
    public static void GenerateToken(){
        try{
            Salesforce_To_Marketing_Cloud__c SFMC = Salesforce_To_Marketing_Cloud__c.getInstance();

            http http = new http();
            httpRequest req = new httpRequest();
            string endpoint = 'https://'+SFMC.Sub_Domain__c +'.auth.marketingcloudapis.com/v2/token';
            
            req.setEndpoint(endpoint);
            req.setMethod('POST');
            req.setHeader('Content-Type', 'application/x-www-form-urlencoded');
            string ReqBody = 'grant_type=' + SFMC.grant_type__c +
                '&client_id=' + SFMC.ClientId__c +
                '&client_secret=' +SFMC.ClientSecret__c+
                '&account_id=' +SFMC.mid__c;     
            
             req.setBody(ReqBody);
           	system.debug('Request Body' + ReqBody);
            
            httpResponse resp = http.send(req);
            System.debug('Response Status Code: ' + resp.getStatusCode());
            System.debug('Response Body: ' + resp.getBody());
            
            if(resp.getStatusCode() == 200){
                Map<String, Object> newMap = (Map<String, Object>) JSON.deserializeUntyped(resp.getBody());
                String token = String.valueOf(newMap.get('access_token'));
                System.debug('Access Token: ' + token);
                
                list<Marketing_Cloud_Token__c> tokenvalue = [SELECT Id, Name, Marketing_Cloud_Token_Value__c FROM Marketing_Cloud_Token__c LIMIT 1];
                Marketing_Cloud_Token__c MCToken = tokenvalue[0];
                MCToken.Marketing_Cloud_Token_Value__c = token;
                update MCToken;
                
                system.debug('Updated Token'+ MCToken);
                
                system.debug('Token successflly updated');
            }
            
             else {
                System.debug('Error: HTTP Callout failed with status code ' + resp.getStatusCode());
            }
                
        }catch(exception e){
            system.debug('catch error' + e.getMessage());
        }
    }
}