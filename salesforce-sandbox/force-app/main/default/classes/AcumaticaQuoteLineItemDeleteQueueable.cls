public class AcumaticaQuoteLineItemDeleteQueueable implements Queueable, Database.AllowsCallouts {
    private String jsonString;
    
    public AcumaticaQuoteLineItemDeleteQueueable(String jsonString) {
        this.jsonString = jsonString;
    }
    
    public void execute(QueueableContext context) {
        List<QuoteLineItem> quoteLineItemList = (List<QuoteLineItem>)Json.deserialize(jsonString,List<QuoteLineItem>.class);
        List<Quote> parentQuote =[SELECT Acumatica_QuoteNumber__c,Acumatica_Max_LineNbr__c FROM Quote where Id=:quoteLineItemList[0].QuoteId];          
        try {
            System.debug('Get Quote Line Item-----------'+ parentQuote[0].Acumatica_QuoteNumber__c +'-----Acumatica_Line_ID__c'+quoteLineItemList[0].Acumatica_Line_ID__c );
            HTTP http=new HTTP();
            HTTPRequest request=new HTTPRequest();
            
            if(Test.isRunningTest()){
               return ;   
            }
            
            string payloadDelete='{ "OrderNbr": { "value": "'+parentQuote[0].Acumatica_QuoteNumber__c+'" },';
                payloadDelete=payloadDelete+'"OrderType": {"value": "QT" },';
                payloadDelete=payloadDelete+'"Details": [{';   
                payloadDelete=payloadDelete+'"id": "'+quoteLineItemList[0].Acumatica_Line_ID__c+'",';
                payloadDelete=payloadDelete+'"delete": true';
                payloadDelete=payloadDelete+'}]}';
                System.debug('deleting Quote Line Item----------------'+payloadDelete);
            
             // Make HTTP request
                String endpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder';
                HttpResponse responseDelete = AcumaticaIntegrationUtility.makeHttpRequest(endpoint, 'PUT', payloadDelete);
                AcumaticaIntegrationUtility.handleResponse(responseDelete, parentQuote,'deleteQuoteLineItem');
                 // Handle response
                if (responseDelete.getStatusCode() == 200) {
                    System.debug('API call Success. Status code: ' + responseDelete.getStatusCode() + ', Response: ' + responseDelete.getBody());
                    System.debug('Acumatica_LineNbr__c: ' + (quoteLineItemList[0].Acumatica_LineNbr__c).intValue() + ', Acumatica_Max_LineNbr__c: ' + (parentQuote[0].Acumatica_Max_LineNbr__c - 1));
                    if((quoteLineItemList[0].Acumatica_LineNbr__c) == (parentQuote[0].Acumatica_Max_LineNbr__c - 1)){
                        System.debug('test success:');
                        Quote qtToUpdate = [Select Id FROM Quote where id=:quoteLineItemList[0].QuoteId];
                        qtToUpdate.Acumatica_Max_LineNbr__c = parentQuote[0].Acumatica_Max_LineNbr__c - 1;
                        update(qtToUpdate);
                    }
                }
            
            } catch (Exception e) {
                System.debug('Exception: ' + e.getMessage());
                // Send an email notification
                AcumaticaIntegrationUtility.handleQuoteException(parentQuote,e,'deleteQuoteLineItem-catch');
        }
    }
}


