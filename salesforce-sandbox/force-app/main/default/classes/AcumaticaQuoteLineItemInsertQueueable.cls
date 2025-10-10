public class AcumaticaQuoteLineItemInsertQueueable implements Queueable, Database.AllowsCallouts {
    private String jsonString;
    
    public AcumaticaQuoteLineItemInsertQueueable(String jsonString) {
        this.jsonString = jsonString;
    }
    
    public void execute(QueueableContext context) {
        List<QuoteLineItem> qlisToUpdateWithLineNbr = new List<QuoteLineItem>();
        List<QuoteLineItem> quoteLineItemList = (List<QuoteLineItem>)Json.deserialize(jsonString,List<QuoteLineItem>.class);
        List<Id> qliIdList = new List<Id>();

        for(QuoteLineItem qli : quoteLineItemList){
            qliIdList.add(qli.Id);
        }
        List<QuoteLineItem> qliList = [SELECT Quote.Acumatica_QuoteNumber__c,Commissionable__c,Discount,
                                        Description,LineNumber,Product2Id,Product2.Product_code__c,Acumatica_LineNbr__c,
                                        Quantity,QuoteId,UnitPrice,TotalPrice,Acumatica_Line_ID__c, Notes__c
                                        FROM QuoteLineItem where Id IN: qliIdList order by Acumatica_LineNbr__c];
        
        if(quoteLineItemList.size() > 0){
            List <Quote> qtList = [Select AccountId,Acumatica_Max_LineNbr__c,Order_Number__c,
                                    Acumatica_QuoteNumber__c,Customer_Order_Number__c,ExpirationDate,
                                    ShippingAddress,Tax,Order_Date__c,OpportunityId,Sales_Person_ID__c,
                                    Acumatica_Sync_Status__c,Acumatica_Last_Sync_Date__c,Acumatica_Error_Message__c
                                    FROM Quote where id=:quoteLineItemList[0].QuoteId];
            try {
                List <Opportunity> opportunityList = [Select Brand__c FROM Opportunity where Id=:qtList[0].OpportunityId ];
                List <Account> qtList_Account = [SELECT Customer_ID__c,Sales_Person_ID__c FROM Account where Id=:qtList[0].AccountId ];
                Decimal maxLineNumber = qtList[0].Acumatica_Max_LineNbr__c;
                
                String payload = AcumaticaQuoteLineItemClass.constructQuoteLineItemPayload(qliList, qtList,opportunityList,qtList_Account,true);
                
                String endpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder';
                HttpResponse responseInsert = AcumaticaIntegrationUtility.makeHttpRequest(endpoint, 'PUT', payload);
                if (responseInsert.getStatusCode() == 200) {
                    System.debug('Success to API Call  '+responseInsert.getStatusCode()+'  '+responseInsert.getBody()+ 'Payload' +payload);
                    for(QuoteLineItem qli : qliList){
                        qli.Acumatica_LineNbr__c = maxLineNumber++;
                        qlisToUpdateWithLineNbr.add(qli);
                    }
                }
                qtList[0].Acumatica_Max_LineNbr__c = maxLineNumber;
                System.debug('qlisToUpdateWithLineNbr  '+qlisToUpdateWithLineNbr);
                
                List<QuoteLineItem> qliListWithLineNbrAndId = new List<QuoteLineItem>();

                string endPointStr = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder/QT/'+qtList[0].Acumatica_QuoteNumber__c+'?$expand=Details';
                HttpResponse responseGet = AcumaticaIntegrationUtility.makeHttpRequest(endPointStr, 'GET', '');
                
                if (responseGet.getStatusCode() == 200) {
                    Map<String, Object> responseMap = (Map<String, Object>) JSON.deserializeUntyped(responseGet.getBody());
                    List<Object> details = (List<Object>) responseMap.get('Details');
                    
                    for (QuoteLineItem qli : qlisToUpdateWithLineNbr) {
                        for (Object detailObj : details) {
                            Map<String, Object> detail = (Map<String, Object>) detailObj;
                            Map<String, Object> salesforceIdField = (Map<String, Object>) detail.get('SalesforceId');
                            if (salesforceIdField != null && salesforceIdField.get('value') == qli.Id) {
                                Map<String, Object> idField = (Map<String, Object>) detail.get('id');
                                if (idField != null) {
                                    qli.Acumatica_Line_ID__c = (String) idField.get('value');
                                    qliListWithLineNbrAndId.add(qli);
                                }
                                break;
                            }
                        }
                    }
                } 
                
                // Use Queueable for updates to avoid future method chaining
                if (!qliListWithLineNbrAndId.isEmpty()) {
                    System.enqueueJob(new AcumaticaQuoteLineItemUpdateQueueable(JSON.serialize(qliListWithLineNbrAndId)));
                }
                if (!qtList.isEmpty()) {
                    System.enqueueJob(new AcumaticaQuoteUpdateQueueable(JSON.serialize(qtList)));
                }
                
            } catch (Exception e) {
                AcumaticaIntegrationUtility.handleQuoteException(qtList,e,'insertQuoteLineItem-catch');
                System.debug('Exception: ' + e.getMessage());
            }
        }
    }
}


