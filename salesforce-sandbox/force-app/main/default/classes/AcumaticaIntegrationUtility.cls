public class AcumaticaIntegrationUtility {

    public static final String ACUMATICA_ENDPOINT = Acumatica_Integration__c.getInstance().Base_URL__c;
    public static HttpResponse makeHttpRequest(String endpoint, String method, String payload) {
        if(checkRecursive.accumaticaAccessToken == null) {
            checkRecursive.accumaticaAccessToken = [SELECT ID, Carls_Token_Value__c FROM Carls_Token__c LIMIT 1]?.Carls_Token_Value__c;
        }

        HttpRequest request = new HttpRequest();
        request.setEndpoint(endpoint);
        request.setMethod(method);
        request.setTimeout(40000);
        if(method != 'GET'){
            request.setHeader('Content-Type', 'application/json;charset=UTF-8');
            request.setBody(payload);
        }
        request.setHeader('Authorization', 'Bearer ' + checkRecursive.accumaticaAccessToken);
    	
        return new Http().send(request);
    }

    public static void handleResponse(HttpResponse response, List<Quote> quoteList, String className){
        if (response.getStatusCode() == 200 || response.getStatusCode() == 204) {
            quoteList[0].Acumatica_Sync_Status__c = 'Success';
            quoteList[0].Acumatica_Last_Sync_Date__c = Datetime.now();
            quoteList[0].Acumatica_Error_Message__c = '';
            System.debug(className + ' - Acumtica API call success. Status code: ' + response.getStatusCode() + ', Response: ' + response.getBody());
        } else {
            quoteList[0].Acumatica_Sync_Status__c = 'Failed';
            quoteList[0].Acumatica_Error_Message__c = Test.isRunningTest() ? '' : parseActualError(response.getBody());
            quoteList[0].Acumatica_Last_Sync_Date__c = Datetime.now();
            System.debug(className + ' - Acumtica API call failed. Status code: ' + response.getStatusCode() + ', Response: ' + response.getBody());
            string error = className + ' - Acumtica API call failed.  ' +response.getBody();
            sendErrorEmail(error,className, quoteList[0].Acumatica_QuoteNumber__c);
        }
        update quoteList;
    }

    public static void sendErrorEmail(String errorMessage, String fname, String quoteid) {
        Messaging.SingleEmailMessage mail = new Messaging.SingleEmailMessage();
        
        String current_user = UserInfo.getUserEmail();
        
        String[] toAddresses = new String[] {'raj.bhairav@outlook.com','suresh.daniel@gmail.com','seshwarajaysai@gmail.com'};
        mail.setToAddresses(toAddresses);
    
        mail.setSubject('Error in '+fname+' Apex Code -'+quoteid);
        mail.setPlainTextBody('An error occurred in the '+fname+' Apex code:\n\n' + errorMessage);
    
        Messaging.sendEmail(new Messaging.SingleEmailMessage[]{mail});
    }

    public static void handleQuoteException(List<Quote> quoteList, Exception e,String className) {
            quoteList[0].Acumatica_Sync_Status__c = 'Failed';
            quoteList[0].Acumatica_Error_Message__c = Test.isRunningTest() ? '' : e.getMessage();
            quoteList[0].Acumatica_Last_Sync_Date__c = Datetime.now();
            update quoteList;
            System.debug('InsertQT Future Class - Exception: ' + e.getMessage());
            // Send an email notification
            sendErrorEmail(e.getMessage(),className, quoteList[0].Acumatica_QuoteNumber__c);
    }
    
    public static String parseActualError(String responseBody){
        Map<String, Object> responseData;
        try{
            responseData = (Map<String, Object>) JSON.deserializeUntyped(responseBody);
        } catch (Exception e) {
            // If it's not JSON, just return the raw string wrapped in error HTML
            return '<div style="color: #b71c1c; font-family: Arial,Helvetica,sans-serif; font-size: 13px;">'
                + '<strong>Error:</strong><br>'
                + responseBody.escapeHtml4()
                + '</div>';
        }
        
        String actualErrMessage;
        
        if (responseData.containsKey('innerException')) {
            Map<String, Object> innerEx = (Map<String, Object>) responseData.get('innerException');
            if (innerEx.containsKey('exceptionMessage')) {
                actualErrMessage = (String) innerEx.get('exceptionMessage');
            }
        }
        
        if (String.isBlank(actualErrMessage) && responseData.containsKey('exceptionMessage')) {
            actualErrMessage = (String) responseData.get('exceptionMessage');
        }
        
        List<String> errorList = new List<String>();
        findErrorsRecursive(responseData, errorList);
        
        if(actualErrMessage != null || errorList.size() > 0){
            String errStr = '<div style="color: #b71c1c; font-family: Arial,Helvetica,sans-serif; font-size: 13px;">'
                + '<strong>Error:</strong><br>';
            if(actualErrMessage != null){
                actualErrMessage = errStr
                    + actualErrMessage
                    + '</div>';
            }else if(errorList.size() > 0){
                for(String err : errorList){
                    errStr += err + '<br>';
                }
                actualErrMessage = errStr + '</div>';
            }
            
        }else{
            actualErrMessage = responseBody;
        }
        
        System.debug('Meaningful Error Message: ' + actualErrMessage);
        return actualErrMessage;
    }
    
    private static void findErrorsRecursive(Object node, List<String> results) {
        if (node instanceof Map<String, Object>) {
            Map<String, Object> mapNode = (Map<String, Object>) node;
            for (String key : mapNode.keySet()) {
                Object val = mapNode.get(key);

                if (key.equalsIgnoreCase('error') && val instanceof String) {
                    results.add((String) val);
                }
                if (key.equalsIgnoreCase('exceptionMessage') && val instanceof String) {
                    results.add((String) val);
                }

                findErrorsRecursive(val, results);
            }
        } else if (node instanceof List<Object>) {
            for (Object item : (List<Object>) node) {
                findErrorsRecursive(item, results);
            }
        }
    }
}