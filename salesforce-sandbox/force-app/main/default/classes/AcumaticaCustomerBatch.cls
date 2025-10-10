/**
 * Test Class: AcumaticaIntegrationControllerTest
 */
global class AcumaticaCustomerBatch implements Database.Batchable <sObject>, Database.Stateful, Database.AllowsCallouts {
    public Acumatica_Integration__c acumaticaSetting = new Acumatica_Integration__c();
    public DateTime startDate;
    public DateTime endDate;
    public DateTime finalDate;
    public string endpointParameters = '';
    public string strHeaderCookie = '';
    
	global AcumaticaCustomerBatch(DateTime startDate, DateTime endDate, DateTime finalDate, string strHeaderCookie) {
        this.startDate = startDate;
        this.endDate = endDate;
        this.finalDate = finalDate;
        this.strHeaderCookie = strHeaderCookie;
        
        if(startDate < finalDate && endDate > finalDate) {
            endDate = finalDate;
        }
        
        // endpointParameters = '$filter=LastModifiedDateTime%20ge%20datetimeoffset\'' + startDate.format('YYYY-MM-dd') + '\'%20and%20LastModifiedDateTime%20le%20datetimeoffset\'' + endDate.format('YYYY-MM-dd') + '\'&$expand=BillingContact,BillingContact/Address,Contacts,Contacts/Contact,Contacts/Contact/Address,MainContact,MainContact/Address,PrimaryContact,PrimaryContact/Address,ShippingContact,ShippingContact/Address,Location';
        endpointParameters = '$filter=LastModifiedDateTime%20ge%20datetimeoffset\'' + startDate.format('YYYY-MM-dd') + '\'%20and%20LastModifiedDateTime%20le%20datetimeoffset\'' + endDate.format('YYYY-MM-dd') + '\'';
        if(startDate > finalDate) {
            endpointParameters = '';
        }
	}
	
	global List<sObject> start(Database.BatchableContext BC) {
        return [SELECT Id FROM Profile LIMIT 1];
    } 
    
	global void execute(Database.BatchableContext bc, List<sObject> scope) {
        if(String.isNotBlank(endpointParameters) && String.isNotBlank(strHeaderCookie)) {
            System.debug('====endpointParameters in batch====' + endpointParameters);
            AcumaticaIntegrationController.getAllCustomer(endpointParameters, strHeaderCookie);
        }
	}
    
	global void finish(Database.BatchableContext bc) {
	    System.debug('=====finish=====');
	    
        startDate = startDate.addDays(1);
        endDate = endDate.addDays(1);
        
        // Call the next batch until the last page
        List<Acumatica_Integration__c> settingList = [SELECT Id, Fetch_Acumatica_Customer_From__c, Customer_Last_Updated_Date__c, Stop_Customer_Batch__c FROM Acumatica_Integration__c LIMIT 1];
	    if(settingList.size() > 0) {
	        acumaticaSetting = settingList[0];
	    }
	    
        if(!acumaticaSetting.Stop_Customer_Batch__c && startDate <= finalDate) {
            AcumaticaCustomerBatch objBatch = new AcumaticaCustomerBatch(startDate, endDate, finalDate, strHeaderCookie);
            if(!Test.isRunningTest()) {
                Database.executeBatch(objBatch);    
            }
        } 
        
        if(Test.isRunningTest() || (acumaticaSetting.Id != null && !(!acumaticaSetting.Stop_Customer_Batch__c && startDate <= finalDate))) {
            Boolean isLogout = IntegrationUtility.logoutAcumatica(strHeaderCookie); 
            System.debug('====isLogout====' + isLogout);
            
            Acumatica_Integration__c tempAcumaticaSetting = new Acumatica_Integration__c(
                Id = acumaticaSetting.Id,
                Customer_Last_Updated_Date__c = DateTime.now(),
                Fetch_Acumatica_Customer_From__c = null
            );
            update tempAcumaticaSetting;
        }
	}
}