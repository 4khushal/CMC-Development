public class EmailOptOutCheckBoxHandler {
    public static void updateOptOutLeads(){
        
    
    /*
    public static void updateOptOutLeads(List<Lead> updatedLeads, Map<Id, Lead> oldLeadsMap) {
       /* List<Lead> leadsToUpdate = new List<Lead>();
        Set<Id> updatedLeadIds = new Set<Id>();  

        for (Lead updatedLead : updatedLeads) {
           

            System.debug('Processing Lead: ' + updatedLead.Id);

            if (oldLeadsMap != null && oldLeadsMap.containsKey(updatedLead.Id)) {
                Lead oldLead = oldLeadsMap.get(updatedLead.Id);

                // Check if Unsubscribe__c or rec__c fields have changed
                if (updatedLead.Unsubscribe__c != oldLead.Unsubscribe__c || updatedLead.rec__c != oldLead.rec__c) {
                    System.debug('Field changes detected for Lead: ' + updatedLead.Id);

                    // Query leads with the same SubscriberKey
                    List<Lead> leadsWithSameSubscriberKey = [
                        SELECT Id, Unsubscribe__c, rec__c, Name
                        FROM Lead
                        WHERE Subscriber_Key1__c = :updatedLead.Subscriber_Key1__c
                        FOR UPDATE
                    ];

                    for (Lead lead : leadsWithSameSubscriberKey) {
                        if (!updatedLeadIds.contains(lead.Id)) {
                            if (updatedLead.Unsubscribe__c == true) {
                                // If Unsubscribe__c is true, force rec__c to false
                                lead.Unsubscribe__c = true;
                                lead.rec__c = false;  // Maintain mutual exclusivity
                                System.debug('Unsubscribe__c = true; Setting rec__c = false for Lead: ' + lead.Name);
                            } else {
                                // If Unsubscribe__c is false, sync rec__c as provided by the salesperson
                                lead.Unsubscribe__c = false;
                                lead.rec__c = updatedLead.rec__c;  // Sync the salesperson's input
                                System.debug('Unsubscribe__c = false; Syncing rec__c = ' + updatedLead.rec__c + ' for Lead: ' + lead.Name);
                            }

                            leadsToUpdate.add(lead);
                            updatedLeadIds.add(lead.Id);
                        }
                    }

                    // Handle the current lead as well
                    Lead leadToUpdate = new Lead(Id = updatedLead.Id);
                    leadToUpdate.Unsubscribe__c = updatedLead.Unsubscribe__c;
                    leadToUpdate.rec__c = updatedLead.rec__c;  // Respect the user's input for rec__c
                    System.debug('Updating current Lead: ' + updatedLead.Name);

                    if (!updatedLeadIds.contains(leadToUpdate.Id)) {
                        leadsToUpdate.add(leadToUpdate);
                        updatedLeadIds.add(leadToUpdate.Id);
                    }
                }
            }
        }

        // Update leads
        if (!leadsToUpdate.isEmpty()) {
            try {
                Database.SaveResult[] results = Database.update(leadsToUpdate, false);
                for (Integer i = 0; i < results.size(); i++) {
                    if (!results[i].isSuccess()) {
                        System.debug('Error updating Lead: ' + results[i].getErrors()[0].getMessage());
                    } else {
                        System.debug('Successfully updated Lead: ' + leadsToUpdate[i].Id);
                    }
                }
                System.debug('Total Leads Updated: ' + leadsToUpdate.size());
            } catch (DmlException e) {
                System.debug('DML Exception during update: ' + e.getMessage());
                throw e;
            }
        } else {
            System.debug('No Leads to update.');
        }*/
    }
}