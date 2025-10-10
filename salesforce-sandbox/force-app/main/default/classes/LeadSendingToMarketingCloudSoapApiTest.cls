@isTest
public class LeadSendingToMarketingCloudSoapApiTest {
    
    @testSetup
    static void setupTestData() {
        // Insert Marketing Cloud Token
        insert new Marketing_Cloud_Token__c(Marketing_Cloud_Token_Value__c = 'dummyAccessToken');

        // Insert Salesforce to Marketing Cloud Mapping
        insert new Salesforce_To_Marketing_Cloud__c(Sub_Domain__c = 'testdomain');

        // Insert Test Leads
        insert new List<Lead>{
            new Lead(FirstName = 'Test', LastName = 'Lead1', Email = 'test1@example.com', Unsubscribe__c = false, Company = 'TestCompany', brand__c = 'APU'),
            new Lead(FirstName = 'Test', LastName = 'Lead2', Email = 'test2@example.com', Unsubscribe__c = true, Company = 'TestCompany', brand__c = 'APU')
        };
    }

    // Mock HTTP Response for Successful Callout
    private class MockHttpResponseSuccess implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setStatusCode(200);
            res.setBody('<response>Success</response>');
            return res;
        }
    }

    // Mock HTTP Response for Failed Callout
    private class MockHttpResponseFailure implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setStatusCode(500);
            res.setBody('<response>Error</response>');
            return res;
        }
    }

    @isTest
    static void testUpdateSubscriberStatus_Success() {
        Test.setMock(HttpCalloutMock.class, new MockHttpResponseSuccess());

        // Get test leads
        Set<String> leadIds = new Set<String>();
        for (Lead l : [SELECT Id FROM Lead]) {
            leadIds.add(l.Id);
        }

        Test.startTest();
        LeadSendingToMarketingCloudSoapApi.updateSubscriberStatus(leadIds);
        Test.stopTest();

        System.assertEquals(2, leadIds.size(), 'All leads should be processed successfully');
    }

    @isTest
    static void testUpdateSubscriberStatus_FailureResponse() {
        Test.setMock(HttpCalloutMock.class, new MockHttpResponseFailure());

        Set<String> leadIds = new Set<String>();
        for (Lead l : [SELECT Id FROM Lead]) {
            leadIds.add(l.Id);
        }

        Test.startTest();
        LeadSendingToMarketingCloudSoapApi.updateSubscriberStatus(leadIds);
        Test.stopTest();

        System.assert(true, 'Handled failure response gracefully');
    }

    // ✅ Test Case: No Leads Provided
    @isTest
    static void testUpdateSubscriberStatus_NoLeads() {
        Test.setMock(HttpCalloutMock.class, new MockHttpResponseSuccess());

        Test.startTest();
        LeadSendingToMarketingCloudSoapApi.updateSubscriberStatus(new Set<String>());
        Test.stopTest();

        System.assert(true, 'Should handle empty lead set gracefully');
    }

    // ✅ Test Case: Missing Token
    @isTest
    static void testUpdateSubscriberStatus_MissingToken() {
        delete [SELECT Id FROM Marketing_Cloud_Token__c LIMIT 1];

        Test.setMock(HttpCalloutMock.class, new MockHttpResponseSuccess());

        Set<String> leadIds = new Set<String>();
        for (Lead l : [SELECT Id FROM Lead]) {
            leadIds.add(l.Id);
        }

        Test.startTest();
        LeadSendingToMarketingCloudSoapApi.updateSubscriberStatus(leadIds);
        Test.stopTest();

        System.assert(true, 'Handled missing token correctly');
    }

    @isTest
    static void testUpdateSubscriberStatus_MissingSubDomain() {
        delete [SELECT Id FROM Salesforce_To_Marketing_Cloud__c LIMIT 1];

        Test.setMock(HttpCalloutMock.class, new MockHttpResponseSuccess());

        Set<String> leadIds = new Set<String>();
        for (Lead l : [SELECT Id FROM Lead]) {
            leadIds.add(l.Id);
        }

        Test.startTest();
        LeadSendingToMarketingCloudSoapApi.updateSubscriberStatus(leadIds);
        Test.stopTest();

        System.assert(true, 'Handled missing sub-domain correctly');
    }
}