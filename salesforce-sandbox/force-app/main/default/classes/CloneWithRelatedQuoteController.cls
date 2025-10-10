public with sharing class CloneWithRelatedQuoteController {
    @AuraEnabled
    public static Id cloneQuoteWithRelated(Id quoteId) {
        // Clone the Quote
        Quote originalQuote = [SELECT Id, Name, OpportunityId, Terms_ID__c, Pricebook2Id, BillingStreet, BillingCity, BillingState, BillingPostalCode, BillingCountry, ShippingStreet, ShippingCity, ShippingState, ShippingPostalCode, ShippingCountry, Status, Description, 
                               Request_Date__c, Customer_Ref_Number__c, ShipVia__c, User_CC_Lead_Time__c, Sales_Person_ID__c, Bill_To_Attention_c__c,
                               Bill_To_Email_c__c, Bill_To_Phone_c__c, BillingName, Ship_To_Attention_c__c, Ship_To_Email_c__c, Ship_To_Phone_c__c, 
                               ShippingName, ShippingHandling, Account__c, User_CC_Reason_OnHold_c__c, (SELECT Id, UnitPrice, Quantity, PricebookEntryId, Product2Id FROM QuoteLineItems) FROM Quote WHERE Id = :quoteId];

        
        Quote clonedQuote = originalQuote.clone(false, true);
        
        // Billing Address
        clonedQuote.BillingStreet = originalQuote.BillingStreet;
        clonedQuote.BillingCity = originalQuote.BillingCity;
        clonedQuote.BillingState = originalQuote.BillingState;
        clonedQuote.BillingPostalCode = originalQuote.BillingPostalCode;
        clonedQuote.BillingCountry = originalQuote.BillingCountry;
        
        // Shipping Address
        clonedQuote.ShippingStreet = originalQuote.ShippingStreet;
        clonedQuote.ShippingCity = originalQuote.ShippingCity;
        clonedQuote.ShippingState = originalQuote.ShippingState;
        clonedQuote.ShippingPostalCode = originalQuote.ShippingPostalCode;
        clonedQuote.ShippingCountry = originalQuote.ShippingCountry;
        
        clonedQuote.OpportunityId = originalQuote.OpportunityId;
        clonedQuote.Terms_ID__c = originalQuote.Terms_ID__c;
        clonedQuote.Status = originalQuote.Status;
        clonedQuote.Description = originalQuote.Description;
        clonedQuote.Request_Date__c = originalQuote.Request_Date__c;
        clonedQuote.Customer_Ref_Number__c = originalQuote.Customer_Ref_Number__c;
        clonedQuote.ShipVia__c = originalQuote.ShipVia__c;
        clonedQuote.User_CC_Lead_Time__c = originalQuote.User_CC_Lead_Time__c;
        clonedQuote.Sales_Person_ID__c = originalQuote.Sales_Person_ID__c;
        clonedQuote.Bill_To_Attention_c__c = originalQuote.Bill_To_Attention_c__c;
        clonedQuote.Bill_To_Email_c__c = originalQuote.Bill_To_Email_c__c;
        clonedQuote.Bill_To_Phone_c__c = originalQuote.Bill_To_Phone_c__c;
        clonedQuote.BillingName = originalQuote.BillingName;
        clonedQuote.Ship_To_Attention_c__c = originalQuote.Ship_To_Attention_c__c;
        clonedQuote.Ship_To_Email_c__c = originalQuote.Ship_To_Email_c__c;
        clonedQuote.Ship_To_Phone_c__c = originalQuote.Ship_To_Phone_c__c;
        clonedQuote.ShippingName = originalQuote.ShippingName;
        clonedQuote.ShippingHandling = originalQuote.ShippingHandling;
        clonedQuote.Account__c = originalQuote.Account__c;
        clonedQuote.User_CC_Reason_OnHold_c__c = originalQuote.User_CC_Reason_OnHold_c__c;
        insert clonedQuote;
        
        // Clone related Quote Line Items
        List<QuoteLineItem> originalLineItems = originalQuote.QuoteLineItems;
        List<QuoteLineItem> clonedLineItems = new List<QuoteLineItem>();
        for (QuoteLineItem item : originalLineItems) {
            QuoteLineItem clonedItem = item.clone(false, true);
            clonedItem.QuoteId = clonedQuote.Id;
            clonedItem.UnitPrice = item.UnitPrice;
            clonedItem.Quantity = item.Quantity;
            clonedItem.PricebookEntryId = item.PricebookEntryId;
            clonedItem.Product2Id = item.Product2Id;
            clonedLineItems.add(clonedItem);
        }
        insert clonedLineItems; 
        
        return clonedQuote.Id;
    } 
}