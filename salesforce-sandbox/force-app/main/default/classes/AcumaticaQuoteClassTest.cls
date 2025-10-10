@isTest
public class AcumaticaQuoteClassTest {
    
    @testSetup
    static void setupTestData() {
        Account acc = new Account(
            Name = 'Test Account',
            Customer_ID__c = '1123122',
            BillingStreet = '123 Main St',
            BillingCity = 'San Francisco',
            BillingState = 'Texas',
            BillingPostalCode = '94105',
            BillingCountry = 'United States'
        );
        insert acc;
        
        Contact con = new Contact(
            LastName = 'Test Contact',
            Email = 'test@example.com',
            AccountId = acc.Id
        );
        insert con;
        
        Opportunity opp = new Opportunity(
            Name = 'Test Opportunity',
            AccountId = acc.Id,
            CloseDate = Date.today().addDays(10),
            StageName = 'Prospecting',
            Brand__c = 'SBS',
            Datasource__c = 'MetaTradeApp'
        );
        insert opp;
        
        Id pricebookId = Test.getStandardPricebookId();
        Pricebook2 standardPricebook = new Pricebook2(
            Id = pricebookId,
            IsActive = true
        );
        update standardPricebook;
        Product2 prod = new Product2(
            Name = 'Test Product',
            IsActive = true
        );
        insert prod;
        
        PricebookEntry pbe = new PricebookEntry(
            Pricebook2Id = standardPricebook.Id,
            Product2Id = prod.Id,
            UnitPrice = 95,
            IsActive = true
        );
        insert pbe;
        
                Quote quote = new Quote(
            Name = 'Test Quote',
            OpportunityId = opp.Id,
            Pricebook2Id = standardPricebook.Id,
            Status = 'Draft',
            AcumaticaQuoteNumber__c = 'QT000001',
            Order_Date__c = Date.today(),
            Request_Date__c = Date.today(),
            BillingName = 'Billing Test',
            ShippingName = 'Shipping Test',
            Ship_To_Attention_c__c = 'Ship Person',
            Ship_To_Email_c__c = 'ship@example.com',
            Ship_To_Phone_c__c = '1234567890',
            Bill_To_Attention_c__c = 'Bill Person',
            Bill_To_Email_c__c = 'bill@example.com',
            Bill_To_Phone_c__c = '0987654321',
            Branch_ID__c = 'PU',
            Terms_ID__c = '4060',
            User_CC_Lead_Time__c = '2 weeks',
            User_CC_Subtotal__c = 950.00,
            DFA_Sent__c = true,
            Handoff_Email_to_Customer__c = true,
            CC_info_forwarded_Internally__c = false,
            Email_for_Payment_Receipt__c = 'payment@example.com',
            RSM_Confirms_DFA_Match_Order__c = true,
            Email_for_DFA__c = 'dfa@example.com',
            Drawing_Request_Date__c = Date.today().addDays(-5),
            User_CC_Reason_OnHold_c__c = 'Payment or deposit needed'
        );
        quote.BillingStreet = '123 Billing St';
        quote.BillingCity = 'Billing City';
        quote.BillingState = 'California';
        quote.BillingPostalCode = '90001';
        quote.BillingCountry = 'United States';
        
        quote.ShippingStreet = '456 Shipping Ave';
        quote.ShippingCity = 'Shipping Town';
        quote.ShippingState = 'Texas';
        quote.ShippingPostalCode = '75001';
        quote.ShippingCountry = 'United States';
        
        quote.QuoteToStreet = '789 QuoteTo Road';
        quote.QuoteToCity = 'Quote City';
        quote.QuoteToState = 'Florida';
        quote.QuoteToPostalCode = '33001';
        quote.QuoteToCountry = 'United States';
        
        insert quote;
        
        System.assertNotEquals(null, quote.Id, 'Quote insertion failed');
        
        QuoteLineItem qli = new QuoteLineItem(
            QuoteId = quote.Id,
            Quantity = 10,
            UnitPrice = 95,
            Description = 'Test QLI',
            PricebookEntryId = pbe.Id
        );
        insert qli;    
        
        ContentVersion cv = new ContentVersion(
            Title = 'TestFile',
            PathOnClient = 'TestFile.pdf',
            VersionData = Blob.valueOf('Sample Content')
        );
        insert cv;
        
        Id contentDocId = [SELECT ContentDocumentId FROM ContentVersion WHERE Id = :cv.Id].ContentDocumentId;
        
        ContentDocumentLink cdl = new ContentDocumentLink(
            LinkedEntityId = quote.Id,
            ContentDocumentId = contentDocId,
            ShareType = 'V'
        );
        insert cdl;
    }
    
    public class AcumaticaMock implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setStatusCode(200);
            res.setBody('{"Details": [{"id": "1"}]}');
            return res;
        }
    }
    
    @isTest
    static void test_acumaticaQuoteUpsert() {
        Quote q = [SELECT Id FROM Quote LIMIT 1];
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AcumaticaMock());
        AcumaticaQuoteClass.acumaticaQuoteUpsert(JSON.serialize(new List<Quote>{ q }));
        Test.stopTest();
    }
    
    @isTest
    static void test_Delete_QT() {
        Quote q = [SELECT Id, Acumatica_QuoteNumber__c FROM Quote LIMIT 1];
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AcumaticaMock());
        AcumaticaQuoteClass.Delete_QT(JSON.serialize(new List<Quote>{ q }));
        Test.stopTest();
    }
    
    @isTest
    static void test_QuoteuploadFile() {
        List<Quote> quotes = [SELECT Id FROM Quote LIMIT 1];
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AcumaticaMock());
        AcumaticaQuoteClass.QuoteuploadFile(new List<Id>{ quotes[0].Id });
        Test.stopTest();
    }
    @isTest
    static void test_QuoteuploadFile_WithDocument() {
        Quote quote = [SELECT Id FROM Quote LIMIT 1];
        
        ContentVersion cv = new ContentVersion(
            Title = 'TestDoc',
            PathOnClient = 'TestDoc.pdf',
            VersionData = Blob.valueOf('Test Content')
        );
        insert cv;
        
        Id cdId = [SELECT ContentDocumentId FROM ContentVersion WHERE Id = :cv.Id].ContentDocumentId;
        
        insert new ContentDocumentLink(
            ContentDocumentId = cdId,
            LinkedEntityId = quote.Id,
            ShareType = 'V'
        );
        
        Test.setMock(HttpCalloutMock.class, new AcumaticaMock());
        Test.startTest();
        AcumaticaQuoteClass.QuoteuploadFile(new List<Id>{ quote.Id });
        Test.stopTest();
    }
    @isTest
    static void test_accumaticaQuoteSync() {
        List<Quote> quotes = [SELECT Id FROM Quote LIMIT 1];
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new AcumaticaMock());
        AcumaticaQuoteClass.accumaticaQuoteSync(new List<String>{ quotes[0].Id });
        Test.stopTest();
    }
    
}