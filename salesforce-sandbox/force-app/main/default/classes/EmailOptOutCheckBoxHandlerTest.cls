@isTest
public class EmailOptOutCheckBoxHandlerTest {
    
    @isTest
    static void testUpdateOptOutLeads() {
        Test.startTest();
        EmailOptOutCheckBoxHandler.updateOptOutLeads();
        Test.stopTest();
        /*Lead lead1 = new Lead(
            FirstName = 'Test1',
            LastName = 'User',
            Email = 'test1@example.com',
            subscriber_key__c = 'subKey1',
            Company = 'Company1',
            
            Unsubscribe__c = false,
            rec__c = true
        );
        lead1.Brand__c = 'PU';
        
        Lead lead2 = new Lead(
            FirstName = 'Test2',
            LastName = 'User',
            Email = 'test2@example.com',
            Company = 'Company2',
            
            subscriber_key__c = 'subKey2',
            Unsubscribe__c = false,
            rec__c = false
        );
        lead2.Brand__c = 'PU';
        insert new List<Lead>{ lead1, lead2 };
            
            Lead leadToUpdate1 = [SELECT Id, subscriber_key__c,name, Unsubscribe__c, rec__c FROM Lead WHERE Id = :lead1.Id LIMIT 1];
        Lead leadToUpdate2 = [SELECT Id, subscriber_key__c,name, Unsubscribe__c, rec__c FROM Lead WHERE Id = :lead2.Id LIMIT 1];
        
        List<Lead> updatedLeads = new List<Lead>{ leadToUpdate1, leadToUpdate2 };
            
            Map<Id, Lead> oldLeadsMap = new Map<Id, Lead>{
                leadToUpdate1.Id => new Lead(Id = leadToUpdate1.Id, Unsubscribe__c = false, rec__c = true),
                    leadToUpdate2.Id => new Lead(Id = leadToUpdate2.Id, Unsubscribe__c = false, rec__c = false)
                    };
                        
                        leadToUpdate1.Unsubscribe__c = true; 
        leadToUpdate1.rec__c = false; 
        leadToUpdate2.Unsubscribe__c = false;
        leadToUpdate2.rec__c = true; 
        
        Test.startTest();
        EmailOptOutCheckBoxHandler.updateOptOutLeads(updatedLeads, oldLeadsMap);
        Test.stopTest();
        
        Lead updatedLead1 = [SELECT Id, Unsubscribe__c, rec__c FROM Lead WHERE Id = :leadToUpdate1.Id];
        Lead updatedLead2 = [SELECT Id, Unsubscribe__c, rec__c FROM Lead WHERE Id = :leadToUpdate2.Id];
        
        System.assertEquals(true, updatedLead1.Unsubscribe__c, 'Unsubscribe__c should be true');
        System.assertEquals(false, updatedLead1.rec__c, 'rec__c should be false for the unsubscribed lead');
        
        System.assertEquals(false, updatedLead2.Unsubscribe__c, 'Unsubscribe__c should be false');
        System.assertEquals(true, updatedLead2.rec__c, 'rec__c should be synced to true for the non-unsubscribed lead');
        */
    }

    
    
}