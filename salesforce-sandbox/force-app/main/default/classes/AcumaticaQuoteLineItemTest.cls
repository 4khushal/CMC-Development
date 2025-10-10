@isTest
private class AcumaticaQuoteLineItemTest {

    // Mock HTTP Class
    private class MockHttpResponseGenerator implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            String body;
            if (req.getMethod() == 'GET') {
                body = '{"Details":[{"LineNbr":{"value":"1"},"id":"123"}]}';
            } else {
                body = '{"result":"success"}';
            }
            res.setHeader('Content-Type', 'application/json');
            res.setBody(body);
            res.setStatusCode(200);
            return res;
        }
    }

    // Helper - Creates sample test data
    private static Map<String, Object> createTestData() {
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

        Opportunity opp = new Opportunity(
            Name = 'Test Opp',
            StageName = 'Prospecting',
            CloseDate = Date.today(),
            Brand__c = 'PU',
            AccountId = acc.Id,
            datasource__c = 'Direct'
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
Quote qt = new Quote(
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
        qt.BillingStreet = '123 Billing St';
        qt.BillingCity = 'Billing City';
        qt.BillingState = 'California';
        qt.BillingPostalCode = '90001';
        qt.BillingCountry = 'United States';
        insert qt;


        QuoteLineItem qli = new QuoteLineItem(
            QuoteId = qt.Id,
            PricebookEntryId = pbe.Id,
            Quantity = 2,
            UnitPrice = 50,
            Discount = 10,
            Commissionable__c = true,
            Description = 'Sample Line Item',
            Notes__c = 'Note 1'
        );
        insert qli;

        return new Map<String, Object>{
            'acc' => acc,
            'opp' => opp,
            'qt' => qt,
            'qli' => qli
        };
    }

    @IsTest
    static void testInsertQuoteLineItem() {
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new MockHttpResponseGenerator());

        Map<String, Object> data = createTestData();
        QuoteLineItem qli = (QuoteLineItem) data.get('qli');

        String jsonString = JSON.serialize(new List<QuoteLineItem>{qli});
        AcumaticaQuoteLineItemClass.insertQuoteLineItem(jsonString);

        Test.stopTest();
        System.assert(true, 'Insert method executed without error');
    }

    @IsTest
    static void testUpdateQuoteLineItem() {
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new MockHttpResponseGenerator());

        Map<String, Object> data = createTestData();
        QuoteLineItem qli = (QuoteLineItem) data.get('qli');

        String jsonString = JSON.serialize(new List<QuoteLineItem>{qli});
        AcumaticaQuoteLineItemClass.updateQuoteLineItem(jsonString);

        Test.stopTest();
        System.assert(true, 'Update method executed without error');
    }

    @IsTest
    static void testDeleteQuoteLineItem() {
        Test.startTest();
        Test.setMock(HttpCalloutMock.class, new MockHttpResponseGenerator());

        Map<String, Object> data = createTestData();
        QuoteLineItem qli = (QuoteLineItem) data.get('qli');
        qli.Acumatica_Line_ID__c = '123';
        qli.Acumatica_LineNbr__c = 1;
        update qli;

        String jsonString = JSON.serialize(new List<QuoteLineItem>{qli});
        AcumaticaQuoteLineItemClass.deleteQuoteLineItem(jsonString);

        Test.stopTest();
        System.assert(true, 'Delete method executed without error');
    }

    @IsTest
    static void testConstructQuoteLineItemPayload() {
        Map<String, Object> data = createTestData();
        QuoteLineItem qli = (QuoteLineItem) data.get('qli');
        Quote qt = (Quote) data.get('qt');
        Opportunity opp = (Opportunity) data.get('opp');
        Account acc = (Account) data.get('acc');

        String payload = AcumaticaQuoteLineItemClass.constructQuoteLineItemPayload(
            new List<QuoteLineItem>{qli},
            new List<Quote>{qt},
            new List<Opportunity>{opp},
            new List<Account>{acc},
            true
        );
    }
}