public class AcumaticaQuoteLineItemUpdateQueueable implements Queueable, Database.AllowsCallouts {
    private String jsonString;
    
    public AcumaticaQuoteLineItemUpdateQueueable(String jsonString) {
        this.jsonString = jsonString;
    }
    
    public void execute(QueueableContext context) {
        List<QuoteLineItem> quoteLineItemList = (List<QuoteLineItem>)Json.deserialize(jsonString,List<QuoteLineItem>.class);
        List <Quote> qtList = [Select AccountId,Acumatica_Max_LineNbr__c,Order_Number__c,
                                    Acumatica_QuoteNumber__c,Customer_Order_Number__c,ExpirationDate,
                                    ShippingAddress,Tax,Order_Date__c,OpportunityId,Sales_Person_ID__c,
                                    Acumatica_Sync_Status__c,Acumatica_Last_Sync_Date__c,Acumatica_Error_Message__c
                                    FROM Quote where id=:quoteLineItemList[0].QuoteId];
        try {

            List<Id> qliIdList = new List<Id>();
            for(QuoteLineItem qli : quoteLineItemList){
                qliIdList.add(qli.Id);
            }
            List<QuoteLineItem> qliList = [SELECT Quote.Acumatica_QuoteNumber__c,Commissionable__c,Discount,
                                        Description,LineNumber,Product2Id,Product2.Product_code__c,
                                        Quantity,QuoteId,UnitPrice,TotalPrice,Acumatica_Line_ID__c, Notes__c
                                        FROM QuoteLineItem where Id IN: qliIdList];
            List <Opportunity> opportunityList = [Select Brand__c FROM Opportunity where Id=:qtList[0].OpportunityId ];
            List <Account> qtList_Account = [SELECT Customer_ID__c,Sales_Person_ID__c FROM Account where Id=:qtList[0].AccountId ];
            String payload = AcumaticaQuoteLineItemClass.constructQuoteLineItemPayload(qliList, qtList,opportunityList,qtList_Account,false);
            System.debug('Payload for updateQuoteLineItem: ' + payload);
            String endpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder';
            HttpResponse responseUpdate = AcumaticaIntegrationUtility.makeHttpRequest(endpoint, 'PUT', payload);
            AcumaticaIntegrationUtility.handleResponse(responseUpdate, qtList,'updateQuoteLineItem');
        } catch (Exception e) {
            System.debug('Exception: ' + e.getMessage());
            // Send an email notification
            AcumaticaIntegrationUtility.handleQuoteException(qtList,e,'updateQuoteLineItem-catch');
        }    
    }
}


