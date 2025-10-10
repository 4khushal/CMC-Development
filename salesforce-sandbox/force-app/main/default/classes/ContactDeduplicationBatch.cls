public class ContactDeduplicationBatch implements Database.Batchable<SObject>, Database.Stateful {
    private Set<String> duplicateEmails = new Set<String>();
    private Integer batchSize;
    private Boolean initialized = false;

    public ContactDeduplicationBatch(Integer batchSize) {
        this.batchSize = batchSize;
    }

    public Database.QueryLocator start(Database.BatchableContext bc) {
        if (!initialized) {
            // Initialize the set of duplicate emails
            String duplicateEmailQuery = 'SELECT Email FROM Contact WHERE Email != null GROUP BY Email HAVING COUNT(Id) > 1 LIMIT 200';
            List<AggregateResult> emailResults = Database.query(duplicateEmailQuery);

            for (AggregateResult ar : emailResults) {
                duplicateEmails.add((String) ar.get('Email'));
            }

            // Log the number of duplicate emails found
            System.debug('Number of duplicate emails: ' + duplicateEmails.size());
            initialized = true;
        }

        // Query to fetch contacts with the duplicate emails
        String contactQuery = 'SELECT Id, AccountId, Email, MailingStreet, MailingCity, MailingState, MailingPostalCode, MailingCountry, Phone, Duplicate_Found__c, Has_History__c ' +
                              'FROM Contact ' +
                              'WHERE Email IN :duplicateEmails ' +
                              'ORDER BY Email';
        return Database.getQueryLocator(contactQuery);
    }

    public void execute(Database.BatchableContext bc, List<Contact> scope) {
        Map<String, List<Contact>> emailToContactsMap = new Map<String, List<Contact>>();
        List<Id> contactIds = new List<Id>();

        // Group contacts by email
        for (Contact contact : scope) {
            if (emailToContactsMap.containsKey(contact.Email)) {
                emailToContactsMap.get(contact.Email).add(contact);
            } else {
                emailToContactsMap.put(contact.Email, new List<Contact>{contact});
            }
            contactIds.add(contact.Id);
        }

        // Fetch tasks related to contacts
        Map<Id, List<Task>> contactTasks = new Map<Id, List<Task>>();
        for (Task task : [SELECT Id, WhoId FROM Task WHERE WhoId IN :contactIds]) {
            if (!contactTasks.containsKey(task.WhoId)) {
                contactTasks.put(task.WhoId, new List<Task>());
            }
            contactTasks.get(task.WhoId).add(task);
        }

        // Fetch cases related to contacts
        Map<Id, List<Case>> contactCases = new Map<Id, List<Case>>();
        for (Case caseRecord : [SELECT Id, ContactId FROM Case WHERE ContactId IN :contactIds]) {
            if (!contactCases.containsKey(caseRecord.ContactId)) {
                contactCases.put(caseRecord.ContactId, new List<Case>());
            }
            contactCases.get(caseRecord.ContactId).add(caseRecord);
        }

        // Log the tasks and cases found
        System.debug('Tasks found: ' + contactTasks);
        System.debug('Cases found: ' + contactCases);

        List<Contact> contactsToUpdate = new List<Contact>();
        List<Contact> contactsToDelete = new List<Contact>();
        List<Task> tasksToUpdate = new List<Task>();
        List<Case> casesToUpdate = new List<Case>();

        // Process each group of duplicate contacts
        for (String email : emailToContactsMap.keySet()) {
            List<Contact> duplicates = emailToContactsMap.get(email);
            Contact primaryContact = duplicates[0];
            Boolean hasDuplicates = duplicates.size() > 1;

            // Set flags for the primary contact
            if (hasDuplicates) {
                primaryContact.Duplicate_Found__c = true;
            }
            primaryContact.Has_History__c = contactTasks.containsKey(primaryContact.Id);

            // Merge data from duplicate contacts into the primary contact
            for (Integer i = 1; i < duplicates.size(); i++) {
                Contact duplicate = duplicates[i];
                primaryContact.MailingStreet = primaryContact.MailingStreet != null ? primaryContact.MailingStreet : duplicate.MailingStreet;
                primaryContact.MailingCity = primaryContact.MailingCity != null ? primaryContact.MailingCity : duplicate.MailingCity;
                primaryContact.MailingState = primaryContact.MailingState != null ? primaryContact.MailingState : duplicate.MailingState;
                primaryContact.MailingPostalCode = primaryContact.MailingPostalCode != null ? primaryContact.MailingPostalCode : duplicate.MailingPostalCode;
                primaryContact.MailingCountry = primaryContact.MailingCountry != null ? primaryContact.MailingCountry : duplicate.MailingCountry;
                primaryContact.Phone = primaryContact.Phone != null ? primaryContact.Phone : duplicate.Phone;
                primaryContact.AccountId = primaryContact.AccountId != null ? primaryContact.AccountId : duplicate.AccountId;

                if (contactTasks.containsKey(duplicate.Id)) {
                    primaryContact.Has_History__c = true;
                    for (Task task : contactTasks.get(duplicate.Id)) {
                        task.WhoId = primaryContact.Id;
                        tasksToUpdate.add(task);
                    }
                }

                if (contactCases.containsKey(duplicate.Id)) {
                    for (Case caseRecord : contactCases.get(duplicate.Id)) {
                        caseRecord.ContactId = primaryContact.Id;
                        casesToUpdate.add(caseRecord);
                    }
                }

                contactsToDelete.add(duplicate);
            }
            contactsToUpdate.add(primaryContact);
        }

        // Log the primary contacts to update
        System.debug('Primary Contacts to Update: ' + contactsToUpdate);
        // Log the duplicate contacts to delete
        System.debug('Duplicate Contacts to Delete: ' + contactsToDelete);
        // Log the tasks to update
        System.debug('Tasks to Update: ' + tasksToUpdate);
        // Log the cases to update
        System.debug('Cases to Update: ' + casesToUpdate);

        // Update tasks first
        if (!tasksToUpdate.isEmpty()) {
            try {
                update tasksToUpdate;
                System.debug('Updated tasks: ' + tasksToUpdate);
            } catch (DmlException e) {
                System.debug('Failed to update tasks: ' + e.getMessage());
            }
        }

        // Update cases next
        if (!casesToUpdate.isEmpty()) {
            try {
                update casesToUpdate;
                System.debug('Updated cases: ' + casesToUpdate);
            } catch (DmlException e) {
                System.debug('Failed to update cases: ' + e.getMessage());
            }
        }

        // Update primary contacts
        if (!contactsToUpdate.isEmpty()) {
            try {
                update contactsToUpdate;
                System.debug('Updated contacts: ' + contactsToUpdate);
            } catch (DmlException e) {
                System.debug('Failed to update contacts: ' + e.getMessage());
            }
        }

        // Delete duplicate contacts last
        if (!contactsToDelete.isEmpty()) {
            try {
                delete contactsToDelete;
                System.debug('Deleted contacts: ' + contactsToDelete);
            } catch (DmlException e) {
                System.debug('Failed to delete contacts: ' + e.getMessage());
            }
        }
    }

    public void finish(Database.BatchableContext bc) {
        System.debug('Batch processing complete.');
    }
}