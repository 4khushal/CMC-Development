@isTest
public class ScheduledCheckAttachmentsBatchTest {
    
    @isTest
    static void testScheduledCheckAttachmentsBatch() {
        // Step 1: Create a test Opportunity
        Opportunity testOpportunity = new Opportunity(
            Name = 'Test Opportunity',
            StageName = 'Prospecting',
            CloseDate = Date.today().addDays(30),
            Brand__c='APU',
            Datasource__c	= 'MetaTradeApp' 
        );
        insert testOpportunity;
        
        // Step 2: Create test data - Quotes
        List<Quote> testQuotes = new List<Quote>();
        for (Integer i = 0; i < 3; i++) {
            testQuotes.add(new Quote(
                Name = 'Test Quote ' + i,
                Status = 'New',
                Attachment_Updated__c = false,
                OpportunityId = testOpportunity.Id, // Set the required OpportunityId
                Terms_ID__c = '504505',
                BillingPostalCode='01720'
                
               
                
            ));
        }
        insert testQuotes;
        
        // Step 3: Create a test ContentVersion
        ContentVersion testVersion = new ContentVersion(
            Title = 'Test Document',
            PathOnClient = 'test.pdf',
            VersionData = Blob.valueOf('Test data'),
            FirstPublishLocationId = testQuotes[0].Id // Linking to the first Quote
        );
        insert testVersion;
        
        // Step 4: Query for the ContentDocumentId from the inserted ContentVersion
        ContentDocumentLink contentLink = [
            SELECT ContentDocumentId
            FROM ContentDocumentLink
            WHERE LinkedEntityId = :testQuotes[0].Id
            LIMIT 1
        ];

        // Step 5: Run the batch class
        Test.startTest();
        ScheduledCheckAttachmentsBatch batchJob = new ScheduledCheckAttachmentsBatch();
        batchJob.execute(null);
        Test.stopTest();
        
        // Step 6: Verify the results
        Quote updatedQuote = [SELECT Id, Attachment_Updated__c FROM Quote WHERE Id = :testQuotes[0].Id];
        //System.assertEquals(true, updatedQuote.Attachment_Updated__c, 'The Attachment_Updated__c field should be set to true');

        // Verify that the other quotes are not updated
        for (Integer i = 1; i < testQuotes.size(); i++) {
            Quote nonUpdatedQuote = [SELECT Id, Attachment_Updated__c FROM Quote WHERE Id = :testQuotes[i].Id];
            System.assertEquals(false, nonUpdatedQuote.Attachment_Updated__c, 'The Attachment_Updated__c field should remain false');
        }
    }
}