@isTest
public class ContactDeduplicationBatchTest {

    @testSetup
    static void setup() {
        // Create duplicate contacts with valid country values
        List<Contact> contacts = new List<Contact>();
        for (Integer i = 0; i < 10; i++) {
            contacts.add(new Contact(
                FirstName = 'Test' + i,
                LastName = 'User' + i,
                Email = 'duplicate@example.com',
                MailingStreet = '123 Main St',
                MailingCity = 'Anytown',
                MailingState = 'California',
                MailingPostalCode = '12345',
                MailingCountry = 'United States',
                Phone = '123-456-7890'
            ));
        }
        insert contacts;

        // Create tasks related to some of the contacts
        List<Task> tasks = new List<Task>();
        for (Integer i = 0; i < 5; i++) {
            tasks.add(new Task(
                Subject = 'Test Task ' + i,
                Status = 'Not Started',
                Priority = 'Normal',
                WhoId = contacts[i].Id
            ));
        }
        insert tasks;
    }
    
    @isTest
    static void testBatchExecution() {
        // Execute the batch
        Test.startTest();
        ContactDeduplicationBatch batch = new ContactDeduplicationBatch(200);
        Database.executeBatch(batch, 200);
        Test.stopTest();
        
        // Verify the results
        List<Contact> contacts = [SELECT Id, Email, MailingStreet, MailingCity, MailingState, MailingPostalCode, MailingCountry, Phone, Duplicate_Exists__c, Has_History__c 
                                  FROM Contact WHERE Email = 'duplicate@example.com'];
        
        // There should be only one primary contact left
        System.assertEquals(1, contacts.size(), 'There should be only one primary contact remaining.');
        
        Contact primaryContact = contacts[0];
        
        // Verify other fields if necessary
    }
}