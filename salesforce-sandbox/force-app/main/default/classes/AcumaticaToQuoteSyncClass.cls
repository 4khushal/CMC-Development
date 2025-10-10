public class AcumaticaToQuoteSyncClass {
    
    @InvocableMethod(label='Accumatica to Quote Sync' description='Quote')
    public static void AccToSfQuoteSync(List<string> quoteIds){
        List<Quote> quotes = [SELECT Id,PriceBook2Id,Acumatica_QuoteNumber__c,Acumatica_Max_LineNbr__c,(SELECT Id From QuoteLineItems) FROM Quote WHERE Id = : quoteIds[0]];

        try {
            checkRecursive.AccQuoteLineItemSync = true;
            string endPointStr = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder/QT/'+quotes[0].Acumatica_QuoteNumber__c+'?$expand=Details';
            HttpResponse responseget = AcumaticaIntegrationUtility.makeHttpRequest(endPointStr, 'GET', null);
            System.debug('Response: '+ responseget.getBody());
            Map<String, Object> meta = (Map<String, Object>) JSON.deserializeUntyped(responseget.getBody());
            List<Object> myMapObjects = (List<Object>) meta.get('Details');
            System.debug('Get endpoint  '+endPointStr+ 'responseBody ----'+responseget);
            Integer AcclineItemcount = myMapObjects.size();
            System.debug('Count of Details: ' + AcclineItemcount);
            
            //For Quote
            if(responseget.getStatusCode() == 200 && AcclineItemcount != null){
                
                List<QuoteLineItem> existingLineItems = quotes[0].QuoteLineItems;
                System.debug('existingLineItem ID' + quoteIds[0]);
                
                // If there are existing line items, delete them
                if (!existingLineItems.isEmpty()) {
                    delete existingLineItems;
                }
                
                // Create new line items
                List<QuoteLineItem> newLineItems = new List<QuoteLineItem>();
                Decimal maxLineNbr = 0;
                Set<String> productNameList = new Set<String>();
                Map<String,String> productToPBMap = new Map<String,String>();
                Map<String,String> productNameToIdMap = new Map<String,String>();
                
                for (Object myMapObject : myMapObjects) {
                    Map<String, Object> detailMap = (Map<String, Object>) myMapObject;
                    Map<String, Object> inventoryIdField = (Map<String, Object>) detailMap.get('InventoryID');
                    if(inventoryIdField.keySet().size() > 0){
                        productNameList.add(String.valueOf(inventoryIdField.get('value')));
                    }
                }
                
                List<PricebookEntry> priceBookEntryList = [SELECT Id,Product2Id,Product2.ProductCode FROM PricebookEntry WHERE Product2.ProductCode IN: productNameList AND PriceBook2Id =: quotes[0].PriceBook2Id];
                
                for(PricebookEntry pbe : priceBookEntryList){
                    productToPBMap.put(pbe.Product2Id, pbe.Id);
                    productNameToIdMap.put(pbe.Product2.ProductCode,pbe.Product2Id);
                }
                
                // Loop through each detail object in the array
                for (Object myMapObject : myMapObjects) {
                    Map<String, Object> detailMap = (Map<String, Object>) myMapObject;

                    String AcumaticaLineId = String.valueOf(detailMap.get('id'));
                    System.debug('AcumaticaLineId ID' + String.valueOf(detailMap.get('id')));
                    Map<String, Object> inventoryIdField = (Map<String, Object>) detailMap.get('InventoryID');
                    Map<String, Object> OrderQtyField = (Map<String, Object>) detailMap.get('OrderQty');
                    Map<String, Object> DiscountPercentField = (Map<String, Object>) detailMap.get('DiscountPercent');
                    Map<String, Object> LineNbrField = (Map<String, Object>) detailMap.get('LineNbr');
                    Map<String, Object> UnitPriceField = (Map<String, Object>) detailMap.get('UnitPrice');
                    Map<String, Object> LineDescriptionField = (Map<String, Object>) detailMap.get('LineDescription');
                    
                    String inventoryId = String.valueOf(inventoryIdField.get('value'));
                    String productId = productNameToIdMap.get(inventoryId);
                    String pbeId = productToPBMap.get(productId);
                    
                    Decimal lineNbr = (Decimal) LineNbrField.get('value');
                    if (lineNbr > maxLineNbr) {
                        maxLineNbr = lineNbr;
                    }

                    newLineItems.add(new QuoteLineItem(
                        QuoteId = quoteIds[0],
                        Product2Id = productId,
                        PricebookEntryId = pbeId,
                        Quantity = (Decimal) OrderQtyField.get('value'),
                        Discount = (Decimal) DiscountPercentField.get('value'),
                        Acumatica_LineNbr__c = lineNbr,
                        UnitPrice = (Decimal) UnitPriceField.get('value'),
                        Description = (String) LineDescriptionField.get('value'),
                        Acumatica_Line_ID__c = AcumaticaLineId
                    ));
                }
                
                maxLineNbr++;
                
                // Insert new line items
                if (!newLineItems.isEmpty()) {
                    insert newLineItems;
                }
                
                quotes[0].Acumatica_Max_LineNbr__c = maxLineNbr;
                update quotes;
                System.debug('Accumatica newLineItems' + newLineItems);
                AcumaticaIntegrationUtility.handleResponse(responseget,quotes,'Accumatica To Salesforce Quote Sync');
            }
        } catch (Exception e) {
            System.debug('Accumatica Quote Sync ' + e.getMessage());
            AcumaticaIntegrationUtility.handleQuoteException(quotes,e,'Accumatica To Salesforce Quote Sync');
        }
    }
}