@isTest
private class CloneWithRelatedQuoteControllerTest { 
    @isTest
    static void testCloneQuoteWithRelated() {
            
        // Create test data for Pricebook2
        Product2 testProduct = new Product2(Name = 'Test Product', Product_code__c = 'P001', Description = 'Test Description');
        insert testProduct;
        
        // Get the standard price book ID
        Id standardPricebookId = Test.getStandardPricebookId();
        
        PriceBookEntry testPriceBookEntry = new PriceBookEntry(
            IsActive = true,
            PriceBook2Id = Test.getStandardPricebookId(), 
            Product2Id = testProduct.Id , 
            UnitPrice=123);
            insert testPriceBookEntry;
        
       
        
        // Create a test Opportunity
        Opportunity testOpportunity = new Opportunity(
            Name = 'Test Opportunity',
            StageName = 'Prospecting',
            CloseDate = Date.today(),
            Brand__c = 'PU',
            Datasource__c	= 'MetaTradeApp' 
        );
       
        
        insert testOpportunity;
        
        // Create a test Quote
        Quote testQuote = new Quote(
            Name = 'Test Quote',
            OpportunityId = testOpportunity.Id,
            Pricebook2Id = Test.getStandardPricebookId(),
            Status = 'Draft',
            Description = 'Test Description',
            Request_Date__c = Date.today(),
            Customer_Ref_Number__c = '123456',
            User_CC_Lead_Time__c = '2 Weeks',
            Bill_To_Attention_c__c = 'John Doe',
            Bill_To_Email_c__c = 'john.doe@example.com',
            Bill_To_Phone_c__c = '1234567890',
            BillingName = 'John Doe',
            Ship_To_Attention_c__c = 'Jane Doe',
            Ship_To_Email_c__c = 'jane.doe@example.com',
            Ship_To_Phone_c__c = '0987654321',
            ShippingName = 'Jane Doe',
            Sales_Person_ID__c = 'CMC-AM',
            Terms_ID__c = 'DOR',
            Branch_ID__c = 'SBS'
        );
        insert testQuote;
        
        // Create a test Quote Line Item
        QuoteLineItem testQuoteLineItem = TestDataFactory.createTestQuoteLineItem(testQuote.Id, testProduct.Id, 1, 100, testPriceBookEntry.Id);
        
        // Call the method to clone the quote with related records
        Test.startTest();
        Id clonedQuoteId = CloneWithRelatedQuoteController.cloneQuoteWithRelated(testQuote.Id);
        Test.stopTest();
        
        // Verify the cloned quote and related line items
        Quote clonedQuote = [SELECT Id, Name, OpportunityId, Status, Description, Request_Date__c, Customer_Ref_Number__c, ShipVia__c, User_CC_Lead_Time__c, Sales_Person_ID__c, Bill_To_Attention_c__c,
                             Bill_To_Email_c__c, Bill_To_Phone_c__c, BillingName, Ship_To_Attention_c__c, Ship_To_Email_c__c, Ship_To_Phone_c__c, ShippingName, Account__c
                             FROM Quote WHERE Id = :clonedQuoteId];
        
        System.assertEquals(testQuote.OpportunityId, clonedQuote.OpportunityId);
        System.assertEquals(testQuote.Status, clonedQuote.Status);
        System.assertEquals(testQuote.Description, clonedQuote.Description);
        System.assertEquals(testQuote.Request_Date__c, clonedQuote.Request_Date__c);
        System.assertEquals(testQuote.Customer_Ref_Number__c, clonedQuote.Customer_Ref_Number__c);
        System.assertEquals(testQuote.ShipVia__c, clonedQuote.ShipVia__c);
        System.assertEquals(testQuote.User_CC_Lead_Time__c, clonedQuote.User_CC_Lead_Time__c);
        //System.assertEquals(testQuote.Sales_Person_ID__c, clonedQuote.Sales_Person_ID__c);
        System.assertEquals(testQuote.Bill_To_Attention_c__c, clonedQuote.Bill_To_Attention_c__c);
        System.assertEquals(testQuote.Bill_To_Email_c__c, clonedQuote.Bill_To_Email_c__c);
        System.assertEquals(testQuote.Bill_To_Phone_c__c, clonedQuote.Bill_To_Phone_c__c);
        System.assertEquals(testQuote.BillingName, clonedQuote.BillingName);
        System.assertEquals(testQuote.Ship_To_Attention_c__c, clonedQuote.Ship_To_Attention_c__c);
        System.assertEquals(testQuote.Ship_To_Email_c__c, clonedQuote.Ship_To_Email_c__c);
        System.assertEquals(testQuote.Ship_To_Phone_c__c, clonedQuote.Ship_To_Phone_c__c);
        //System.assertEquals(testQuote.ShippingName, clonedQuote.ShippingName);
        System.assertEquals(testQuote.Account__c, clonedQuote.Account__c);
        
        List<QuoteLineItem> clonedLineItems = [SELECT Id, QuoteId, UnitPrice, Quantity, PricebookEntryId FROM QuoteLineItem WHERE QuoteId = :clonedQuoteId];
        System.assertEquals(1, clonedLineItems.size());
        QuoteLineItem clonedLineItem = clonedLineItems[0];
        System.assertEquals(testQuoteLineItem.PricebookEntryId, clonedLineItem.PricebookEntryId);
        System.assertEquals(testQuoteLineItem.Quantity, clonedLineItem.Quantity);
    }
}