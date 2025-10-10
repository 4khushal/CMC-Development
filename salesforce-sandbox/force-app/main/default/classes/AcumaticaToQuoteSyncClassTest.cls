@isTest
public class AcumaticaToQuoteSyncClassTest {
    
    @testSetup
    static void setupData() {
        Account acc = new Account( Name = 'Test Account',
                                  Customer_ID__c = '1123122',
                                  BillingStreet = '123 Main St',
                                  BillingCity = 'San Francisco',
                                  BillingState = 'Texas',
                                  BillingPostalCode = '94105',
                                  BillingCountry = 'United States');
        insert acc;
        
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
            UnitPrice = 100,
            IsActive = true
        );
        insert pbe;
        
        Quote qt = new Quote(
            Name = 'Test Quote',
            OpportunityId = opp.Id,
            Pricebook2Id = standardPricebook.Id,
            AcumaticaQuoteNumber__c = 'QT-001',
            Terms_ID__c = '4060'
        );
        insert qt;
    }
    
    @isTest
    static void testQuoteSync() {
        Quote q = [SELECT Id FROM Quote LIMIT 1];
        
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaQuoteResponse());
        
        Test.startTest();
        AcumaticaToQuoteSyncClass.AccToSfQuoteSync(new List<String>{q.Id});
        Test.stopTest();
        
        
    }
    
    public class MockAcumaticaQuoteResponse implements HttpCalloutMock {
        public HTTPResponse respond(HTTPRequest req) {
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            res.setStatusCode(200);
            
            String mockResponse = '{"Details":[' +
                '{"id":"1","InventoryID":{"value":"P001"},"OrderQty":{"value":2},"DiscountPercent":{"value":5},' +
                '"LineNbr":{"value":1},"UnitPrice":{"value":100},"LineDescription":{"value":"Test Line"}}]}';
            
            res.setBody(mockResponse);
            return res;
        }
    }
}