/**
 * Test Class: AcumaticaIntegrationControllerTest
 */
global class CustomerClassBatch implements Database.Batchable <sObject>, Database.Stateful, Database.AllowsCallouts {
	public string strHeaderCookie = '';

	global CustomerClassBatch(string strHeaderCookie) {
        this.strHeaderCookie = strHeaderCookie;
	}

	global List<sObject> start(Database.BatchableContext BC) {
        return [SELECT Id FROM Profile LIMIT 1];
    } 
    
	global void execute(Database.BatchableContext bc, List<sObject> scope) {
		if(String.isNotBlank(strHeaderCookie)) {
			AcumaticaIntegrationController.getAllCustomerClass(strHeaderCookie);
		}
	}
    
	global void finish(Database.BatchableContext bc) {
	    System.debug('=====finish=====');
	}
}