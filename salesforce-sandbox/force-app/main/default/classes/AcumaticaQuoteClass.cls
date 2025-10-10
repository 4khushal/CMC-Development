public class AcumaticaQuoteClass {
    /**
     * Create/Update Quote in Acumatica
     */
    @future(callout=true)
    public static void acumaticaQuoteUpsert(String jsonString) {
        List<Quote> quoteList = (List<Quote>) JSON.deserialize(jsonString, List<Quote>.class);
        try {
            if (quoteList.isEmpty()) {
                throw new IllegalArgumentException('JSON does not contain Quote data.');
            }

            String payload = constructQuotePayload(quoteList);
            System.debug('InsertQT Future Class - Payload: ' + payload);

            // Make HTTP request
            String endpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder';
            HttpResponse responseInsert = AcumaticaIntegrationUtility.makeHttpRequest(endpoint, 'PUT', payload);
            AcumaticaIntegrationUtility.handleResponse(responseInsert, quoteList,'acumaticaQuoteUpsert');

        } catch (Exception e) {
            AcumaticaIntegrationUtility.handleQuoteException(quoteList,e,'acumaticaQuoteUpsert-catch');
        }
    }
   
    /**
     * Delete Quote in Acumatica
     */
    @future(callout=true)
    public static void Delete_QT(String jsonString) {
        List<Quote> quoteList = (List<Quote>) JSON.deserialize(jsonString, List<Quote>.class);
        try {            
            if (quoteList.isEmpty()) {
                throw new IllegalArgumentException('JSON does not contain Quote data.');
            }

            System.debug('jsonString =' + quoteList);
            string payloadDelete='{ "entity": {'; 
            payloadDelete=payloadDelete+'"OrderType": {"value": "QT" },';
            payloadDelete=payloadDelete+'"OrderNbr": {"value": "'+quoteList[0].Acumatica_QuoteNumber__c+'"}';     
            payloadDelete=payloadDelete+'}}';
            System.debug('payloadDelete: ' + payloadDelete);

            // Make HTTP request
            String deleteendpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder/CancelSalesOrder';
            HttpResponse responseDelete = AcumaticaIntegrationUtility.makeHttpRequest(deleteendpoint, 'POST', payloadDelete);
            
             // Handle response
            if (responseDelete.getStatusCode() != 204) {
                System.debug('API call failed. Status code: ' + responseDelete.getStatusCode() + ', Response: ' + responseDelete.getBody()+ ', payloadDelete: ' + payloadDelete);
                string error = 'Error querying Delete Quote record: Response: ' + responseDelete.getBody()+ ', payloadDelete: ' + payloadDelete;
                // Send an email notification
                AcumaticaIntegrationUtility.sendErrorEmail(error,'Delete_QT', quoteList[0].Acumatica_QuoteNumber__c);
            }

        } catch (Exception e) {
            System.debug('Error querying Delete Quote record: ' + e.getMessage());
            // Send an email notification
            AcumaticaIntegrationUtility.sendErrorEmail(e.getMessage(),'Delete_QT-catch', quoteList[0].Acumatica_QuoteNumber__c);
        }
    }

    /**
     * Quote upload File Functionality
     */
    @future(callout=true)
    public static void QuoteuploadFile(List<Id> quoteIds) {
        
      try {
            List<ContentDocumentLink> documentLinks = [SELECT ContentDocumentId, LinkedEntityId, ContentDocument.Title,
                                                        ContentDocument.FileExtension, ContentDocument.LatestPublishedVersionId
                                                        FROM ContentDocumentLink
                                                        WHERE LinkedEntityId IN :quoteIds Order by ContentDocument.Createddate DESC LIMIT 1];
            String token = [SELECT ID, Carls_Token_Value__c FROM Carls_Token__c LIMIT 1]?.Carls_Token_Value__c;
            List<Id> quoteIdList = new List<Id>();
            List<Id> cdIdList = new List<Id>();
            Map<Id,Blob> contentVersionMap = new Map<Id,Blob>();

            for (ContentDocumentLink cdl : documentLinks) {
                quoteIdList.add(cdl.LinkedEntityId);
                cdIdList.add(cdl.ContentDocumentId);
            }
            Map<Id,Quote> quoteMap = new Map<Id,Quote>([SELECT Acumatica_QuoteNumber__c FROM Quote WHERE Id IN :quoteIdList]);
            for(ContentVersion cv : [SELECT Id, VersionData, ContentDocumentId FROM ContentVersion WHERE ContentDocumentId IN :cdIdList]){
                contentVersionMap.put(cv.ContentDocumentId,cv.VersionData);
            }
                
            
            for (ContentDocumentLink cdl : documentLinks) {
                Quote QuoteFrom_sObject = quoteMap.get(cdl.LinkedEntityId);
                Blob versionData = contentVersionMap.get(cdl.ContentDocumentId);
                
                if (versionData == null) {
                    System.debug('Content version not found for document: ' + cdl.ContentDocument.Title);
                    string error = 'Content version not found for document: ' + cdl.ContentDocument.Title;
                    AcumaticaIntegrationUtility.sendErrorEmail(error,'QuoteuploadFile',QuoteFrom_sObject.Acumatica_QuoteNumber__c);
                    continue;
                }
                
                String File_Name_encode = cdl.ContentDocument.Title.replaceAll('[\\\\\\?/:*"<>&]', '_') + '.' + cdl.ContentDocument.FileExtension;
                String File_Name = EncodingUtil.urlEncode(File_Name_encode, 'UTF-8').replace('+', '%20') ;
                
                String endpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT + 'entity/Salesforce/20.200.001/SalesOrder/QT/'+ QuoteFrom_sObject.Acumatica_QuoteNumber__c +'/Files/' + File_Name.escapeJava();
                
                HttpRequest request = new HttpRequest();
                request.setEndpoint(endpoint);
                request.setMethod('PUT');
                request.setHeader('Content-Type', 'application/json;charset=UTF-8');
                request.setTimeout(20000);
                request.setHeader('Authorization', 'Bearer ' + token); // Assuming token is used for authentication
                request.setBodyAsBlob(versionData);          
                
                HttpResponse response = new Http().send(request);
                AcumaticaIntegrationUtility.handleResponse(response, quoteMap.values(),'AcumaticaQuoteClass-QuoteuploadFile');
            }
       } catch (Exception e) {
                System.debug('Exception: ' + e.getMessage());
                AcumaticaIntegrationUtility.sendErrorEmail(e.getMessage(),'QuoteuploadFile-catch',quoteIds[0]);
        }
    }


    @InvocableMethod(label='Accumatica Quote Sync' category='Quote')    
    public static void accumaticaQuoteSync(List<string> quoteIds){
                checkRecursive.AccQuoteLineItemSync = true;
                List<Quote> quotes = [ SELECT Id,Acumatica_QuoteNumber__c,(SELECT Id,QuoteId FROM QuoteLineItems) FROM Quote WHERE Id = : quoteIds[0]];
        try {
                string endPointStr= AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT +'entity/Salesforce/20.200.001/SalesOrder/QT/'+quotes[0].Acumatica_QuoteNumber__c+'?$expand=Details';
                HttpResponse responseget = AcumaticaIntegrationUtility.makeHttpRequest(endPointStr, 'GET', null);

                Map<String, Object> meta = (Map<String, Object>) JSON.deserializeUntyped(responseget.getBody());
                List<Object> myMapObjects = (List<Object>) meta.get('Details');
                System.debug('Get endpoint  '+endPointStr+ 'responseBody ----'+responseget);
            	Integer acclineItemcount = null;
                if(myMapObjects != null){
                    acclineItemcount = myMapObjects.size();
                }
                
                System.debug('Count of Details: ' + acclineItemcount);
                
                //For Quote
                if(responseget.getStatusCode() == 200){
                                
                    List<QuoteLineItem> quoteLineItemListFrom_sObject = quotes[0].QuoteLineItems;
                    String quoteLineItemjsonString = JSON.serialize(quoteLineItemListFrom_sObject);
    
                    //For Quote Line Item
                    if(acclineItemcount != null){
                        //Delete all the Line Items From Acumatica
                        
                        string payloadDelete='{ "OrderNbr": { "value": "'+quotes[0].Acumatica_QuoteNumber__c+'" },';
                        payloadDelete=payloadDelete+'"OrderType": {"value": "QT" },';
                        payloadDelete=payloadDelete+'"Details": [';        
                        for(Integer j=0;j<myMapObjects.size();j++)
                        {
                            Map<String, Object> LineItemMap=(Map<String, Object>)myMapObjects[j];
                            string RnId=String.valueOf(LineItemMap.get('id'));
                            payloadDelete=payloadDelete+'{"id":"' + RnId +'", "delete":true }';   
                            if (j<myMapObjects.size()){
                                payloadDelete=payloadDelete+', ';
                            }
                        }
                        payloadDelete=payloadDelete+']}';
            
                        System.debug('Delete_All_QT_lineItems - Payload: ' + payloadDelete);
                        
                        // Make HTTP request
                        String endpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder';
                        HttpResponse responseDelete = AcumaticaIntegrationUtility.makeHttpRequest(endpoint, 'PUT', payloadDelete);
                        AcumaticaIntegrationUtility.handleResponse(responseDelete, quotes,'AcumaticaQuoteClass-accumaticaQuoteSync');
                        // Handle response
                        if(responseDelete.getStatusCode() == 200){
                            quotes[0].Acumatica_Sync_Status__c = 'In Progress';
                            quotes[0].Acumatica_Error_Message__c = '';
                            update quotes;
                            AcumaticaQuoteLineItemClass.insertQuoteLineItem(quoteLineItemjsonString);
                        }
                    }
                }
                
                System.debug('Accumatica Quote Sync' + quotes[0].Acumatica_QuoteNumber__c);
            } catch (Exception e) {
                AcumaticaIntegrationUtility.handleQuoteException(quotes, e, 'Accumatica Quote Sync-catch');
            }

    }
    
    /**
     * Constructs the payload for the Acumatica REST API call for a given Quote.
     */

    public static String constructQuotePayload(List<Quote> quoteList) {
        
        // Query required data
        Quote quote = [SELECT Opportunity.CloseDate,DFA_Sent__c,Handoff_Email_to_Customer__c,
        CC_info_forwarded_Internally__c,Email_for_Payment_Receipt__c,RSM_Confirms_DFA_Match_Order__c,
        Email_for_DFA__c,Drawing_Request_Date__c,AccountId,Acumatica_QuoteNumber__c,Account__c,
        AdditionalAddress,BillingAddress,BillingName,Bill_To_Attention_c__c,Bill_To_Email_c__c,
        Bill_To_Phone_c__c,Branch_ID__c,ShippingHandling,Customer_ID__c,Customer_Ref_Number__c,
        Description,Email,Order_Date__c,Order_Number__c,QuoteToAddress,Request_Date__c,ShippingAddress,
        ShippingName,Ship_To_Attention_c__c,Ship_To_Email_c__c,Ship_To_Phone_c__c,ShipVia__c,Status,
        Terms_ID__c,TotalPrice,User_CC_Lead_Time__c,User_CC_Subtotal__c,User_CC_Reason_OnHold_c__c,
        Account.Customer_ID__c,Account__r.Name,Account__r.Customer_ID__c 
        FROM Quote WHERE Id = :quoteList[0].Id];
        
        String specifierAccountValue = String.ISBLANK(quote.Account__c) ? '' : quote.Account__r.Name;
        Double CurryTotal = quote.ShippingHandling!=null ? quote.ShippingHandling : 0.0;
        String QuoteDescription = !String.isBlank(quote.Description) ? quote.Description.escapeJava() :'';

        Address billToAdd=(Address)quote.BillingAddress;
        Address ShipToAdd=(Address)quote.ShippingAddress;
        Address QuoteToAdd=(Address)quote.QuoteToAddress;
        Address AdditionalAdd=(Address)quote.AdditionalAddress;
        
        QuotePayloadWrapper payload = new QuotePayloadWrapper();

        payload.CustomerID = new QuotePayloadWrapper.ValueWrapper(quote.Account.Customer_ID__c);
        payload.OrderNbr = new QuotePayloadWrapper.ValueWrapper(quote.Acumatica_QuoteNumber__c);
        payload.OrderTotal = new QuotePayloadWrapper.ValueWrapper(quote.TotalPrice);
        payload.CustomerOrder = new QuotePayloadWrapper.ValueWrapper(quote.Customer_Ref_Number__c);
        payload.ExternalRef = new QuotePayloadWrapper.ValueWrapper(specifierAccountValue);
        payload.AccQuoteDate = new QuotePayloadWrapper.ValueWrapper(quote.Order_Date__c);
        payload.Description = new QuotePayloadWrapper.ValueWrapper(QuoteDescription);
        payload.OrderType = new QuotePayloadWrapper.ValueWrapper('QT');

        payload.BillToAddressOverride = new QuotePayloadWrapper.ValueWrapper(true);
        payload.BillToAddress = new QuotePayloadWrapper.AddressWrapper();
        payload.BillToAddress.AddressLine1 = new QuotePayloadWrapper.ValueWrapper(billToAdd.getStreet());
        payload.BillToAddress.AddressLine2 = new QuotePayloadWrapper.ValueWrapper('');
        payload.BillToAddress.City = new QuotePayloadWrapper.ValueWrapper(billToAdd.getCity());
        payload.BillToAddress.Country = new QuotePayloadWrapper.ValueWrapper(billToAdd.getCountryCode());
        payload.BillToAddress.PostalCode = new QuotePayloadWrapper.ValueWrapper(billToAdd.getPostalCode());
        payload.BillToAddress.State = new QuotePayloadWrapper.ValueWrapper(billToAdd.getStateCode());
        payload.BillToAddress.Validated = new QuotePayloadWrapper.ValueWrapper(false);

        payload.ShipToAddressOverride = new QuotePayloadWrapper.ValueWrapper(true);
        payload.ShipToAddress = new QuotePayloadWrapper.AddressWrapper();
        payload.ShipToAddress.AddressLine1 = new QuotePayloadWrapper.ValueWrapper(ShipToAdd.getStreet());
        payload.ShipToAddress.AddressLine2 = new QuotePayloadWrapper.ValueWrapper('');
        payload.ShipToAddress.City = new QuotePayloadWrapper.ValueWrapper(ShipToAdd.getCity());
        payload.ShipToAddress.Country = new QuotePayloadWrapper.ValueWrapper(ShipToAdd.getCountryCode());
        payload.ShipToAddress.PostalCode = new QuotePayloadWrapper.ValueWrapper(ShipToAdd.getPostalCode());
        payload.ShipToAddress.State = new QuotePayloadWrapper.ValueWrapper(ShipToAdd.getStateCode());
        payload.ShipToAddress.Validated = new QuotePayloadWrapper.ValueWrapper(true);

        payload.BillToContactOverride = new QuotePayloadWrapper.ValueWrapper(true);
        payload.BillToContact = new QuotePayloadWrapper.ContactWrapper();
        payload.BillToContact.BusinessName = new QuotePayloadWrapper.ValueWrapper(quote.BillingName);
        payload.BillToContact.Attention = new QuotePayloadWrapper.ValueWrapper(quote.Bill_To_Attention_c__c);
        payload.BillToContact.Email = new QuotePayloadWrapper.ValueWrapper(quote.Bill_To_Email_c__c);
        payload.BillToContact.Phone1 = new QuotePayloadWrapper.ValueWrapper(quote.Bill_To_Phone_c__c);

        payload.ShipToContactOverride = new QuotePayloadWrapper.ValueWrapper(true);
        payload.ShipToContact = new QuotePayloadWrapper.ContactWrapper();
        payload.ShipToContact.BusinessName = new QuotePayloadWrapper.ValueWrapper(quote.ShippingName);
        payload.ShipToContact.Attention = new QuotePayloadWrapper.ValueWrapper(quote.Ship_To_Attention_c__c);
        payload.ShipToContact.Email = new QuotePayloadWrapper.ValueWrapper(quote.Ship_To_Email_c__c);
        payload.ShipToContact.Phone1 = new QuotePayloadWrapper.ValueWrapper(quote.Ship_To_Phone_c__c);

        payload.RequestedOn = new QuotePayloadWrapper.ValueWrapper(quote.Request_Date__c);
        payload.ShipVia = new QuotePayloadWrapper.ValueWrapper(quote.ShipVia__c);
        payload.Status = new QuotePayloadWrapper.ValueWrapper(quote.Status);
        payload.ShippingSettings = new QuotePayloadWrapper.ShippingSettingsWrapper();
        payload.ShippingSettings.ShipVia = new QuotePayloadWrapper.ValueWrapper(quote.ShipVia__c);

        payload.FinancialSettings = new QuotePayloadWrapper.FinancialSettingsWrapper();
        payload.FinancialSettings.Branch = new QuotePayloadWrapper.ValueWrapper(quote.Branch_ID__c);
        payload.FinancialSettings.Terms = new QuotePayloadWrapper.ValueWrapper(quote.Terms_ID__c);

        payload.custom = new QuotePayloadWrapper.CustomWrapper();
        payload.custom.Document = new QuotePayloadWrapper.DocumentWrapper();
        payload.custom.Document.AttributeHANDEMAIL = new QuotePayloadWrapper.ValueWrapper(quote.Handoff_Email_to_Customer__c);
        payload.custom.Document.AttributeCCINFO = new QuotePayloadWrapper.ValueWrapper(quote.CC_info_forwarded_Internally__c);
        payload.custom.Document.AttributePAYMENTEMA = new QuotePayloadWrapper.ValueWrapper(quote.Email_for_Payment_Receipt__c);
        payload.custom.Document.AttributeRSMCONFIRM = new QuotePayloadWrapper.ValueWrapper(quote.RSM_Confirms_DFA_Match_Order__c);
        payload.custom.Document.AttributeEMAILDFA = new QuotePayloadWrapper.ValueWrapper(quote.Email_for_DFA__c);

        if (quote.Opportunity != null && quote.Opportunity.CloseDate != null) {
            payload.custom.Document.AttributeCLOSEDATE = new QuotePayloadWrapper.ValueWrapper(quote.Opportunity.CloseDate);
        }

        payload.custom.Document.AttributeDFASENT = new QuotePayloadWrapper.ValueWrapper(quote.DFA_Sent__c);
        payload.custom.Document.AttributeDRAWRQDATE = new QuotePayloadWrapper.ValueWrapper(quote.Drawing_Request_Date__c);
        payload.custom.Document.AttributePONUMBER = new QuotePayloadWrapper.ValueWrapper(quote.Customer_Ref_Number__c);

        payload.HoldReason = new QuotePayloadWrapper.ValueWrapper(
            quote.User_CC_Reason_OnHold_c__c == null ? '' : quote.User_CC_Reason_OnHold_c__c
        );
        payload.LeadTime = new QuotePayloadWrapper.ValueWrapper(quote.User_CC_Lead_Time__c);
        payload.UsrCCSubTotal = new QuotePayloadWrapper.ValueWrapper(quote.User_CC_Subtotal__c);
        payload.CuryPremiumFreightAmt = new QuotePayloadWrapper.ValueWrapper(CurryTotal);
        payload.UsrCCRequestedTransferDate = new QuotePayloadWrapper.ValueWrapper(quote.Request_Date__c);

        String jsonPayload = JSON.serialize(payload).replace('AccQuoteDate', 'Date');

        return jsonPayload;
    }
}