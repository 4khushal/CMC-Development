@isTest
private class AcumaticaIntegrationControllerTest {
    @testSetup 
    private static void createTestData() {
        Acumatica_Integration__c settings = Acumatica_Integration__c.getOrgDefaults();
        settings.Stop_Customer_Batch__c = false;
        settings.Customer_Last_Updated_Date__c = null;
        settings.Fetch_Acumatica_Customer_From__c = Date.today().addDays(-2);
        settings.Base_URL__c = 'https://carlsbadmfg-sandbox.acumatica.com/';
        settings.Login_End_Point__c = '/entity/auth/login';
        settings.Logout_End_Point__c = '/entity/auth/logout';
        settings.Customer_Class_End_Point__c = '/entity/Default/20.200.001/CustomerClass';
        settings.Customer_End_Point_1__c = '/entity/CBEndpoint/20.200.001/Customer';
        settings.Customer_End_Point_2__c = '$expand=BillingContact,BillingContact/Address,Contacts,Contacts/Contact,Contacts/Contact/Address,MainContact,MainContact/Address,PrimaryContact,PrimaryContact/Address,ShippingContact,ShippingContact/Address,Location';
        insert settings;
    }
    
    private static testMethod void test1() {
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponseGenerator('LOGIN'));
        Test.startTest();
            IntegrationUtility.loginAcumatica();
        Test.stopTest();
	}
    
	private static testMethod void test2() {
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponseGenerator('CUSTOMER_CLASS'));
        Test.startTest();
            CustomerClassBatch obj = new CustomerClassBatch('TestCookie');
            Database.executeBatch(obj);
        Test.stopTest();
	}
	
	private static testMethod void test3() {
        String sch = '0 0 22 * * ?'; 
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponseGenerator('CUSTOMER_CLASS'));
        Test.startTest();
            CustomerClassScheduler objScheduler = new CustomerClassScheduler();
            System.schedule('CustomerClassScheduler', sch, objScheduler);
        Test.stopTest();
	}
	
	private static testMethod void test4() {
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponseGenerator('CUSTOMER'));
        Test.startTest();
            AcumaticaCustomerBatch obj = new AcumaticaCustomerBatch(Date.today().addDays(-2), Date.today().addDays(-1), Date.today().addDays(2), 'TestCookie');
            Database.executeBatch(obj);
        Test.stopTest();
	}
	
	private static testMethod void test5() {
        String sch = '0 0 22 * * ?'; 
        Test.setMock(HttpCalloutMock.class, new MockAcumaticaResponseGenerator('CUSTOMER'));
        Test.startTest();
            AcumaticaCustomerScheduler objScheduler = new AcumaticaCustomerScheduler();
            System.schedule('AcumaticaCustomerScheduler', sch, objScheduler);
        Test.stopTest();
	}

}