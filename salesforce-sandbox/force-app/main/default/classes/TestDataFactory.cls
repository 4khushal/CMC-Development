public class TestDataFactory {

    public static Account createTestAccount(String accountName) {
        Account testAccount = new Account(
            Name = accountName,
            BillingStreet = '123 Main St',
            BillingCity = 'San Francisco',
            BillingCountry = 'United States',
            BillingPostalCode = '94111',
            BillingState = 'California'
        );
        insert testAccount;
        return testAccount;
    }

    public static Contact createTestContact(Id accountId, String contactLastName) {
        Contact testContact = new Contact(
            LastName = contactLastName,
            AccountId = accountId,
            Email = 'test11@email.com'
        );
        insert testContact;
        return testContact;
    }

    public static Opportunity createTestOpportunity(Id accountId, String opportunityName) {
        Opportunity testOpportunity = new Opportunity(
            Name = opportunityName,
            AccountId = accountId,
            CloseDate = Date.today().addDays(30),
            StageName = 'Prospecting',
            Brand__c = 'SBS',
            Datasource__c = 'APUCMD'
        );
        insert testOpportunity;
        return testOpportunity;
    }

    public static Quote createTestQuote(Id opportunityId, Id accountId, Id standardPricebookId) {
        Quote testQuote = new Quote(
            OpportunityId = opportunityId,
            Account__c = accountId,
            Pricebook2Id = standardPricebookId,
            BillingName = 'Billing Name',
            ShippingName = 'Shipping Name',
            Request_Date__c = Date.today(),
            Order_Date__c = Date.today(),
            Description = 'Test Description',
            Cury_Premium_Freight_Amount__c = 100.00,
            User_CC_Lead_Time__c = 'Lead Time',
            BillingPostalCode = '600073',
            //ShippingPostalCode = '600073',
            Tax = 100.00,
            Sales_Person_ID__c = 'CMC-LD',
            Name = 'SBS-Nov09 - SBS-Nov09',
            Terms_ID__c = 'DOR',
            Branch_ID__c = 'SBS',
           	ShippingStreet = '123 Main Street',
            ShippingCity = 'San Francisco',
            ShippingState = 'California',
            ShippingPostalCode = '94105',
            ShippingCountry = 'United States'
        );
        insert testQuote;
        return testQuote;
    }

    public static QuoteLineItem createTestQuoteLineItem(Id quoteId, Id productId, Decimal quantity, Decimal unitPrice, Id testPriceBookEntry) {
        QuoteLineItem testQuoteLineItem = new QuoteLineItem(
            QuoteId = quoteId,
            Product2Id = productId,
            Quantity = quantity,
            UnitPrice = unitPrice,
            Discount = 10,
            PricebookEntryId = testPriceBookEntry
            
        );
        insert testQuoteLineItem;
        return testQuoteLineItem;
    }

    // Add other methods for updating records if needed
}