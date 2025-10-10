@IsTest
public class AcumaticaAccountTest {
    
    @TestSetup
    static void setupTestData() {
        Acumatica_Integration__c customSetting = new Acumatica_Integration__c();
        customSetting.Base_URL__c = 'https://test.acumatica.com/';
        insert customSetting;
        
        Carls_Token__c token = new Carls_Token__c();
        token.Carls_Token_Value__c = 'test-token-123';
        insert token;
    }
    
    @isTest
    static void testInsertAccountSuccess() {
        Account acc = new Account(
            Name = 'Test Account',
            BillingStreet = '123 Test St',
            BillingCity = 'Test City',
            BillingPostalCode = '12345',
            BillingCountryCode = 'US',
            Phone = '1234567890',
            Main_Contact_Email__c = 'test@test.com',
            Sales_Person_ID__c = 'TEST-SP'
        );
        insert acc;
        
        Test.setMock(HttpCalloutMock.class, new AcumaticaMockHttpResponseGenerator(
            200,
            '{"CustomerID": {"value": "CUST001"}}'
        ));
        
        Test.startTest();
        AcumaticaAccountClass.Insert_Account(JSON.serialize(new List<Account>{acc}));
        Test.stopTest();
        
      
    }
    
    @isTest
    static void testInsertAccountFailure() {
        Account acc = new Account(
            Name = 'Test Account',
            BillingStreet = '123 Test St',
            BillingCity = 'Test City',
            BillingPostalCode = '12345',
            BillingCountryCode = 'CA' 
        );
        insert acc;
        
        Test.setMock(HttpCalloutMock.class, new AcumaticaMockHttpResponseGenerator(
            400,
            '{"error": "Invalid Country Code"}'
        ));
        
        Test.startTest();
        AcumaticaAccountClass.Insert_Account(JSON.serialize(new List<Account>{acc}));
        Test.stopTest();
        
        Account updatedAcc = [SELECT Error_Log__c FROM Account WHERE Id = :acc.Id];
        System.assert(updatedAcc.Error_Log__c != null);
    }
    
    @isTest
    static void testUpdateAccountSuccess() {
        Account acc = new Account(
            Name = 'Test Account',
            Customer_ID__c = 'CUST001',
            BillingStreet = '123 Test St',
            BillingCity = 'Test City',
            BillingPostalCode = '12345',
            BillingCountryCode = 'US',
            Sales_Person_ID__c = 'TEST-SP'
        );
        insert acc;
        
        Map<String, Object> payloadMap = new Map<String, Object>{
            'accountData' => JSON.serialize(new List<Account>{acc}),
                'isSalesPersonChanged' => true
                };
                    
                    Test.setMock(HttpCalloutMock.class, new AcumaticaMockHttpResponseGenerator(
                        200,
                        '{"status": "success"}'
                    ));
        
        Test.startTest();
        AcumaticaAccountClass.Update_Account(JSON.serialize(payloadMap));
        Test.stopTest();
        
        
    }
    
    @isTest
    static void testUpdateAccountFailure() {
        Account acc = new Account(
            Name = 'Test Account',
            Customer_ID__c = 'CUST001',
            BillingStreet = '123 Test St',
            BillingCity = 'Test City', 
            BillingPostalCode = '12345',
            BillingCountryCode = 'CA'
        );
        insert acc;
        
        Map<String, Object> payloadMap = new Map<String, Object>{
            'accountData' => JSON.serialize(new List<Account>{acc}),
                'isSalesPersonChanged' => false
                };
                    
                    Test.setMock(HttpCalloutMock.class, new AcumaticaMockHttpResponseGenerator(
                        400,
                        '{"error": "Invalid Country"}'
                    ));
        
        Test.startTest();
        AcumaticaAccountClass.Update_Account(JSON.serialize(payloadMap));
        Test.stopTest();
        
        Account updatedAcc = [SELECT Error_Log__c FROM Account WHERE Id = :acc.Id];
        System.assert(updatedAcc.Error_Log__c != null);
    }
    
    
    
    private class AcumaticaMockHttpResponseGenerator implements HttpCalloutMock {
        private Integer statusCode;
        private String body;
        
        public AcumaticaMockHttpResponseGenerator(Integer statusCode, String body) {
            this.statusCode = statusCode;
            this.body = body;
        }
        
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            res.setBody(body);
            res.setStatusCode(statusCode);
            return res;
        }
    }
}