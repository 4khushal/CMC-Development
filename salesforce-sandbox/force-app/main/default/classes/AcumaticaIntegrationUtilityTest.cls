@isTest
private class AcumaticaIntegrationUtilityTest {
    
    class MockSuccessCallout implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            res.setBody('{"message": "Success"}');
            res.setStatusCode(200);
            return res;
        }
    }
    
    class MockFailureCallout implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            res.setBody('{"error": "Unauthorized"}');
            res.setStatusCode(401);
            return res;
        }
    }
    
    @testSetup
    static void setup() {
        insert new Acumatica_Integration__c(
            Name = 'Default',
            Base_URL__c = 'https://fake.acumatica.com/api'
        );
        Account acc = new Account(Name = 'Test Account', Customer_ID__c = '1123122',Sales_Person_ID__c = 'SP001',
            BillingCountry = 'United States',
            BillingStreet = '123 Billing St',
        BillingCity = 'Billing City',
        BillingState = 'California',
        BillingPostalCode = '90001');
     
        insert acc;
        Opportunity opp = new Opportunity(
            Name = 'Test Opp', AccountId = acc.Id,
            CloseDate = Date.today().addDays(10), StageName = 'Prospecting',Brand__c = 'PU',
            datasource__c = 'Direct'
        );
        insert opp;
        insert new Quote(
            Name = 'Test Quote', Status = 'Draft', AcumaticaQuoteNumber__c = 'QT123',
            Terms_ID__c = '4060', OpportunityId = opp.Id
        );
    }
    
    @isTest
    static void testMakeHttpRequestSuccess() {
        Test.setMock(HttpCalloutMock.class, new MockSuccessCallout());
        Test.startTest();
        HttpResponse res = AcumaticaIntegrationUtility.makeHttpRequest(
            Acumatica_Integration__c.getInstance().Base_URL__c + '/quote', 
            'POST', '{"dummy":"value"}'
        );
        Test.stopTest();
        System.assertEquals(200, res.getStatusCode());
    }
    
    @isTest
    static void testHandleResponseSuccess() {
        List<Quote> qts = [SELECT Id FROM Quote LIMIT 1];
        HttpResponse res = new HttpResponse();
        res.setStatusCode(200);
        res.setBody('{"message":"OK"}');
        Test.startTest();
        AcumaticaIntegrationUtility.handleResponse(res, qts, 'TestClass');
        Test.stopTest();
        System.assertEquals('Success', [SELECT Acumatica_Sync_Status__c FROM Quote LIMIT 1].Acumatica_Sync_Status__c);
    }
    
    @isTest
    static void testHandleResponseFailure_JSON() {
        List<Quote> qts = [SELECT Id, Acumatica_QuoteNumber__c FROM Quote LIMIT 1];
        HttpResponse res = new HttpResponse();
        res.setStatusCode(401);
        res.setBody('{"error": "Unauthorized"}');
        Test.startTest();
        AcumaticaIntegrationUtility.handleResponse(res, qts, 'TestClass');
        Test.stopTest();
        System.assertEquals('Failed', [SELECT Acumatica_Sync_Status__c FROM Quote LIMIT 1].Acumatica_Sync_Status__c);
    }
    
    @isTest
    static void testHandleResponseFailure_PlainText() {
        List<Quote> qts = [SELECT Id, Acumatica_QuoteNumber__c FROM Quote LIMIT 1];
        HttpResponse res = new HttpResponse();
        res.setStatusCode(500);
        res.setBody('Access Denied');
        Test.startTest();
        AcumaticaIntegrationUtility.handleResponse(res, qts, 'TestClass');
        Test.stopTest();
        System.assertEquals('Failed', [SELECT Acumatica_Sync_Status__c FROM Quote LIMIT 1].Acumatica_Sync_Status__c);
    }
    
    @isTest
    static void testHandleQuoteException() {
        List<Quote> qts = [SELECT Id, Acumatica_QuoteNumber__c FROM Quote LIMIT 1];
        Exception ex = new DmlException('Sample exception occurred');
        Test.startTest();
        AcumaticaIntegrationUtility.handleQuoteException(qts, ex, 'TestClass');
        Test.stopTest();
        System.assertEquals('Failed', [SELECT Acumatica_Sync_Status__c FROM Quote LIMIT 1].Acumatica_Sync_Status__c);
    }

    @isTest
    static void testParseActualErrorWithInnerException() {
        String jsonBody = '{"innerException":{"exceptionMessage":"Inner error"}}';
        String result = AcumaticaIntegrationUtility.parseActualError(jsonBody);
        System.assert(result.contains('Inner error'));
    }

    @isTest
    static void testParseActualErrorNestedErrors() {
        String jsonBody = '{"nestedErrors":[{"error":"One"},{"error":"Two"}]}';
        String result = AcumaticaIntegrationUtility.parseActualError(jsonBody);
        System.assert(result.contains('One') && result.contains('Two'));
    }

    @isTest
    static void testParseActualErrorWithPlainText() {
        String body = '{"test" : "Plain text error"}';
        String result = AcumaticaIntegrationUtility.parseActualError(body);
    }

    @isTest
    static void testSendErrorEmailDirectly() {
        Test.startTest();
        AcumaticaIntegrationUtility.sendErrorEmail('Custom error', 'FunctionName', 'QT999');
        Test.stopTest();
    }
}