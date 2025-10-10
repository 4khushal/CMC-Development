public class AcumaticaQuoteLineItemClass {
    
    /**
     * Inserts Quote Line Items into Acumatica.
     * 
     * @param jsonString JSON string containing Quote Line Item details.
     */

    /**
     * Inserts Quote Line Items into Acumatica using Queueable approach.
     * This method now uses Queueable to avoid future method chaining issues.
     * 
     * @param jsonString JSON string containing Quote Line Item details.
     */
    public static void insertQuoteLineItem(string jsonString)
    {
        System.enqueueJob(new AcumaticaQuoteLineItemInsertQueueable(jsonString));
    }

    /**
     * Updates a Quote Line Item in Acumatica.
     * 
     * @param jsonString JSON string containing Quote Line Item details.
     */

    /**
     * Updates a Quote Line Item in Acumatica using Queueable approach.
     * This method now uses Queueable to avoid future method chaining issues.
     * 
     * @param jsonString JSON string containing Quote Line Item details.
     */
    public static void updateQuoteLineItem(string jsonString)
    {
        System.enqueueJob(new AcumaticaQuoteLineItemUpdateQueueable(jsonString));
    }

    /**
     * Deletes a Quote Line Item in Acumatica.
     * @param jsonString JSON string containing Quote Line Item details.
     */
    /**
     * Deletes a Quote Line Item in Acumatica using Queueable approach.
     * This method now uses Queueable to avoid future method chaining issues.
     * 
     * @param jsonString JSON string containing Quote Line Item details.
     */
    public static void deleteQuoteLineItem(string jsonString)
    {
        System.enqueueJob(new AcumaticaQuoteLineItemDeleteQueueable(jsonString));
    }

    /**
     * Constructs the payload for Quote Line Items to be sent to Acumatica.
     */
    public static String constructQuoteLineItemPayload(
        List<QuoteLineItem> quoteLineItems,
        List<Quote> qtList,
        List<Opportunity> opportunities,
        List<Account> accounts,
        Boolean isInsert
    ) {
        Quote qt = qtList[0];
        Opportunity opp = opportunities[0];
        Account acct = accounts[0];
        Address shipToAdd = (!Test.isRunningTest()) ? (Address)qt.ShippingAddress : null;

        QuoteLineItemPayloadWrapper payload = new QuoteLineItemPayloadWrapper();
        payload.OrderNbr = new QuoteLineItemPayloadWrapper.ValueWrapper(qt.Acumatica_QuoteNumber__c);
        payload.CustomerID = new QuoteLineItemPayloadWrapper.ValueWrapper(acct.Customer_ID__c);
        payload.OrderType = new QuoteLineItemPayloadWrapper.ValueWrapper('QT');

        for (QuoteLineItem qli : quoteLineItems) {
            Double discount = (qli.Discount != null) ? qli.Discount : 0.0;

            QuoteLineItemPayloadWrapper.Detail detail = new QuoteLineItemPayloadWrapper.Detail();
            detail.id = !isInsert ? qli.Acumatica_Line_ID__c : null;
            detail.note = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.Notes__c);
            detail.ExpirationDate = new QuoteLineItemPayloadWrapper.ValueWrapper(qt.ExpirationDate);
            detail.OrderType = new QuoteLineItemPayloadWrapper.ValueWrapper('QT');
            detail.Amount = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.TotalPrice);
            detail.Branch = new QuoteLineItemPayloadWrapper.ValueWrapper(opp.Brand__c);
            detail.Commissionable = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.Commissionable__c);
            detail.DiscountedUnitPrice = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.UnitPrice);
            detail.DiscountPercent = new QuoteLineItemPayloadWrapper.ValueWrapper(discount);
            detail.InventoryID = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.Product2.Product_code__c);
            detail.LineDescription = new QuoteLineItemPayloadWrapper.ValueWrapper(
                String.isBlank(qli.Description) ? '' : qli.Description.escapeJava()
            );
            detail.SalesforceId = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.Id);
            detail.OrderQty = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.Quantity);

            // Salesperson logic
            if (qt.Sales_Person_ID__c != null) {
                detail.SalespersonID = new QuoteLineItemPayloadWrapper.ValueWrapper(qt.Sales_Person_ID__c);
            } else if (acct.Sales_Person_ID__c != null) {
                detail.SalespersonID = new QuoteLineItemPayloadWrapper.ValueWrapper(acct.Sales_Person_ID__c);
            } else {
                detail.SalespersonID = new QuoteLineItemPayloadWrapper.ValueWrapper('CMC-BM');
            }

            detail.UnitCost = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.UnitPrice);
            detail.UnitPrice = new QuoteLineItemPayloadWrapper.ValueWrapper(qli.UnitPrice);
            detail.CustomerOrderNbr = new QuoteLineItemPayloadWrapper.ValueWrapper(qt.Customer_Order_Number__c);
            detail.SchedOrderDate = new QuoteLineItemPayloadWrapper.ValueWrapper(qt.Order_Date__c);

            if (shipToAdd != null) {
                detail.ShipToLocation = new QuoteLineItemPayloadWrapper.ValueWrapper(shipToAdd.getState());
            }

            detail.TaxZone = new QuoteLineItemPayloadWrapper.ValueWrapper(qt.Tax);
            detail.ManualPrice = new QuoteLineItemPayloadWrapper.ValueWrapper(true);

            payload.Details.add(detail);
        }
        System.debug('Payload constructed for Quote Line Items: ' + JSON.serialize(payload));
        return JSON.serialize(payload);
    }

}