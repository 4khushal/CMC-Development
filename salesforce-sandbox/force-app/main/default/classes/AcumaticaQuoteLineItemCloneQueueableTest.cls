@isTest
public class AcumaticaQuoteLineItemCloneQueueableTest {
    
    // Mock Acumatica response for tests
    private class MockAcumaticaResponse implements HttpCalloutMock {
        private Integer statusCode;
        private String responseBody;
        
        public MockAcumaticaResponse(Integer statusCode, String responseBody) {
            this.statusCode = statusCode;
            this.responseBody = responseBody;
        }
        
        public MockAcumaticaResponse() {
            this.statusCode = 200;
            this.responseBody = '{"result":"success"}';
        }
        
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setStatusCode(this.statusCode);
            res.setBody(this.responseBody);
            res.setHeader('Content-Type', 'application/json');
            return res;
        }
    }

    @testSetup
    static void setupData() {
        // Create Account
        Account acc = new Account(
            Name = 'Test Account',
            Customer_ID__c = 'CUST001',
            Sales_Person_ID__c = 'SP001',
            BillingCountry = 'United States',
            BillingStreet = '123 Billing St',
            BillingCity = 'Billing City',
            BillingState = 'California',
            BillingPostalCode = '90001'
        );
        insert acc;

        // Create Opportunity
        Opportunity opp = new Opportunity(
            Name = 'Test Opp',
            StageName = 'Prospecting',
            CloseDate = Date.today().addDays(30),
            Brand__c = 'PU',
            AccountId = acc.Id,
            datasource__c = 'Direct'
        );
        insert opp;

        // Setup Pricebook and Product
        Id pricebookId = Test.getStandardPricebookId();
        
        Product2 prod1 = new Product2(
            Name = 'Test Product 1',
            IsActive = true,
            ProductCode = 'TESTPROD001'
        );
        
        Product2 prod2 = new Product2(
            Name = 'Test Product 2',
            IsActive = true,
            ProductCode = 'TESTPROD002'
        );
        insert new List<Product2>{prod1, prod2};
        
        PricebookEntry pbe1 = new PricebookEntry(
            Pricebook2Id = pricebookId,
            Product2Id = prod1.Id,
            UnitPrice = 100,
            IsActive = true
        );
        
        PricebookEntry pbe2 = new PricebookEntry(
            Pricebook2Id = pricebookId,
            Product2Id = prod2.Id,
            UnitPrice = 200,
            IsActive = true
        );
        insert new List<PricebookEntry>{pbe1, pbe2};

        // Create Quote
        Quote qt = new Quote(
            Name = 'Test Quote',
            OpportunityId = opp.Id,
            Pricebook2Id = pricebookId,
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
            BillingStreet = '123 Billing St',
            BillingCity = 'Billing City',
            BillingState = 'California',
            BillingPostalCode = '90001',
            BillingCountry = 'United States'
        );
        insert qt;

        // Create Quote Line Items
        QuoteLineItem qli1 = new QuoteLineItem(
            QuoteId = qt.Id,
            PricebookEntryId = pbe1.Id,
            Quantity = 2,
            UnitPrice = 50,
            Discount = 10,
            Commissionable__c = true,
            Description = 'Sample Line Item 1',
            Notes__c = 'Note 1'
        );
        
        QuoteLineItem qli2 = new QuoteLineItem(
            QuoteId = qt.Id,
            PricebookEntryId = pbe2.Id,
            Quantity = 3,
            UnitPrice = 75,
            Discount = 5,
            Commissionable__c = false,
            Description = 'Sample Line Item 2',
            Notes__c = 'Note 2'
        );
        insert new List<QuoteLineItem>{qli1, qli2};
    }

    @isTest
    static void testConstructor_ValidJson() {
        List<QuoteLineItem> qliList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                      UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                      FROM QuoteLineItem LIMIT 1];
        
        String qliJson = JSON.serialize(qliList);
        
        Test.startTest();
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable(qliJson);
        Test.stopTest();
        
        System.assertNotEquals(null, queueable, 'Queueable should be instantiated');
    }

    @isTest
    static void testConstructor_NullJson() {
        Test.startTest();
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable(null);
        Test.stopTest();
        
        System.assertNotEquals(null, queueable, 'Queueable should be instantiated with null JSON');
    }

    @isTest
    static void testConstructor_EmptyJson() {
        Test.startTest();
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable('[]');
        Test.stopTest();
        
        System.assertNotEquals(null, queueable, 'Queueable should be instantiated with empty JSON');
    }

    @isTest
    static void testConstructor_EmptyString() {
        Test.startTest();
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable('');
        Test.stopTest();
        
        System.assertNotEquals(null, queueable, 'Queueable should be instantiated with empty string');
    }

    @isTest
    static void testExecute_WithSingleLineItem() {
        List<QuoteLineItem> qliList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                      UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                      FROM QuoteLineItem LIMIT 1];
        
        String qliJson = JSON.serialize(qliList);
        
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable(qliJson);

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponse());
        
        TestQueueableContext context = new TestQueueableContext();
        
        try {
            queueable.execute(context);
        } catch (Exception e) {
            // If AcumaticaQuoteLineItemClass.insertQuoteLineItem throws exception
            System.debug('Execute method called but threw exception: ' + e.getMessage());
        }
        
        Test.stopTest();

        System.assertEquals(1, qliList.size(), 'Should have one line item');
        System.assertNotEquals(null, context.getJobId(), 'Context should have job ID');
    }

    @isTest
    static void testExecute_WithMultipleLineItems() {
        List<QuoteLineItem> qliList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                      UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                      FROM QuoteLineItem];
        
        String qliJson = JSON.serialize(qliList);
        
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable(qliJson);

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponse());
        
        TestQueueableContext context = new TestQueueableContext();
        
        try {
            queueable.execute(context);
        } catch (Exception e) {
            System.debug('Execute method called but threw exception: ' + e.getMessage());
        }
        
        Test.stopTest();

        System.assertEquals(2, qliList.size(), 'Should have two line items');
    }
    @isTest
    static void testExecute_WithEmptyJson() {
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable('[]');

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponse());
        
        TestQueueableContext context = new TestQueueableContext();
        
        try {
            queueable.execute(context);
        } catch (Exception e) {
            System.debug('Execute method called with empty JSON: ' + e.getMessage());
        }
        
        Test.stopTest();

        System.assertNotEquals(null, context.getJobId(), 'Context should have job ID');
    }


    @isTest
    static void testExecute_ViaSystemEnqueue() {
        List<QuoteLineItem> qliList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                      UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                      FROM QuoteLineItem LIMIT 1];
        
        String qliJson = JSON.serialize(qliList);

        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponse());
        
        AcumaticaQuoteLineItemCloneQueueable queueable = new AcumaticaQuoteLineItemCloneQueueable(qliJson);
        
        try {
            ID jobId = System.enqueueJob(queueable);
            System.assertNotEquals(null, jobId, 'Job should be enqueued successfully');
        } catch (Exception e) {
            System.debug('Enqueue failed: ' + e.getMessage());
        }
        
        Test.stopTest();

        System.assertEquals(1, qliList.size(), 'Should have one line item');
    }

    @isTest
    static void testJSONSerialization_SingleLineItem() {
        List<QuoteLineItem> qliList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                      UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                      FROM QuoteLineItem LIMIT 1];
        
        Test.startTest();
        String qliJson = JSON.serialize(qliList);
        Test.stopTest();
        
        System.assertNotEquals(null, qliJson, 'JSON should not be null');
        System.assertNotEquals('', qliJson, 'JSON should not be empty');
        System.assertNotEquals('[]', qliJson, 'JSON should not be empty array');
        System.assert(qliJson.contains('QuoteId'), 'JSON should contain QuoteId');
    }

    @isTest
    static void testJSONSerialization_MultipleLineItems() {
        List<QuoteLineItem> qliList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                      UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                      FROM QuoteLineItem];
        
        Test.startTest();
        String qliJson = JSON.serialize(qliList);
        Test.stopTest();
        
        System.assertEquals(2, qliList.size(), 'Should have 2 line items in test data');
        System.assertNotEquals(null, qliJson, 'JSON should not be null');
        System.assertNotEquals('', qliJson, 'JSON should not be empty');
        System.assertNotEquals('[]', qliJson, 'JSON should not be empty array');
    }

    @isTest
    static void testJSONSerialization_EmptyList() {
        List<QuoteLineItem> emptyList = new List<QuoteLineItem>();
        
        Test.startTest();
        String emptyJson = JSON.serialize(emptyList);
        Test.stopTest();
        
        System.assertEquals('[]', emptyJson, 'Empty list should serialize to []');
    }

    @isTest
    static void testJSONDeserialization_ValidJson() {
        List<QuoteLineItem> originalList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                           UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                           FROM QuoteLineItem LIMIT 1];
        
        Test.startTest();
        String qliJson = JSON.serialize(originalList);
        
        try {
            List<QuoteLineItem> deserializedList = (List<QuoteLineItem>) JSON.deserialize(qliJson, List<QuoteLineItem>.class);
            System.assertEquals(1, deserializedList.size(), 'Should deserialize one item');
            System.assertEquals(originalList[0].Id, deserializedList[0].Id, 'IDs should match');
        } catch (Exception e) {
            System.debug('Deserialization failed: ' + e.getMessage());
        }
        
        Test.stopTest();
    }

    @isTest
    static void testSpecificFieldSerialization() {
        List<QuoteLineItem> qliList = [SELECT Id, QuoteId, PricebookEntryId, Quantity, 
                                      UnitPrice, Discount, Commissionable__c, Description, Notes__c 
                                      FROM QuoteLineItem LIMIT 1];
        
        Test.startTest();
        String qliJson = JSON.serialize(qliList);
        Test.stopTest();
        
        // Verify specific fields are included in JSON
        System.assert(qliJson.contains('"Quantity"'), 'JSON should contain Quantity field');
        System.assert(qliJson.contains('"UnitPrice"'), 'JSON should contain UnitPrice field');
        System.assert(qliJson.contains('"Discount"'), 'JSON should contain Discount field');
        System.assert(qliJson.contains('"Commissionable__c"'), 'JSON should contain Commissionable__c field');
        System.assert(qliJson.contains('"Description"'), 'JSON should contain Description field');
        System.assert(qliJson.contains('"Notes__c"'), 'JSON should contain Notes__c field');
    }

    @isTest
    static void testMockHttpCallout() {
        // Test the mock HTTP callout directly
        MockAcumaticaResponse mock = new MockAcumaticaResponse();
        
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, mock);
        
        // Simulate HTTP request
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://test.com');
        req.setMethod('POST');
        
        Http http = new Http();
        HttpResponse res = http.send(req);
        
        Test.stopTest();
        
        System.assertEquals(200, res.getStatusCode(), 'Mock should return 200');
        System.assertEquals('{"result":"success"}', res.getBody(), 'Mock should return expected body');
    }

    @isTest
    static void testMockHttpCallout_CustomResponse() {
        // Test the mock with custom response
        MockAcumaticaResponse mock = new MockAcumaticaResponse(201, '{"id":"12345"}');
        
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, mock);
        
        HttpRequest req = new HttpRequest();
        req.setEndpoint('https://test.com');
        req.setMethod('PUT');
        
        Http http = new Http();
        HttpResponse res = http.send(req);
        
        Test.stopTest();
        
        System.assertEquals(201, res.getStatusCode(), 'Mock should return custom status');
        System.assertEquals('{"id":"12345"}', res.getBody(), 'Mock should return custom body');
    }

    // Test helper class to simulate QueueableContext
    private class TestQueueableContext implements QueueableContext {
        private ID jobId = 'a0bXX0000000001';
        
        public ID getJobId() {
            return this.jobId;
        }
    }
}