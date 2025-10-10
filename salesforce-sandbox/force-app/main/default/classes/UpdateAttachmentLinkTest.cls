@isTest
public class UpdateAttachmentLinkTest {
    
    @isTest
    static void testProcessQuoteAttachments() {
        // Create Opportunity record (Quote requires an Opportunity)
        Opportunity opp = new Opportunity(
            Name = 'Test Opportunity', 
            StageName = 'Prospecting', 
            CloseDate = Date.today(),
            Brand__c = 'APU',
            DataSource__c = 'MetaTradeApp'
        );
        
        insert opp;
        
        // Create Quote linked to the Opportunity, with a valid BillingPostalCode
        Quote quote = new Quote(Name = 'Test Quote', OpportunityId = opp.Id,
                                BillingPostalCode = '94105',Terms_ID__c = '50PCTN30',Branch_ID__c = 'APU',ShipVia__c = 'CCWLNDA');
    
        insert quote;
        
        // Create ContentVersion (file version) - ContentDocument is automatically created
        ContentVersion cv = new ContentVersion(
            Title = 'Test File Version',
            PathOnClient = 'testfile.txt',
            VersionData = Blob.valueOf('Test content')
        );
        insert cv;
        
        // Query the ContentVersion to get the ContentDocumentId
        cv = [SELECT ContentDocumentId FROM ContentVersion WHERE Id = :cv.Id LIMIT 1];
        
        ContentDocumentLink docLink = new ContentDocumentLink(
            ContentDocumentId = cv.ContentDocumentId,  // Use the ContentDocumentId from the ContentVersion
            LinkedEntityId = quote.Id,
            ShareType = 'V', // Viewer
            Visibility = 'AllUsers'
        );
        insert docLink;
        
        // Now run the method
        Test.startTest();
        Set<Id> quoteIdsToProcess = new Set<Id>{quote.Id};
        UpdateAttachmentLinkHandler.processQuoteAttachments(quoteIdsToProcess);
        Test.stopTest();
        
        quote = [SELECT Attachment_Link__c FROM Quote WHERE Id = :quote.Id];
        System.assertNotEquals(null, quote.Attachment_Link__c, 'Attachment_Link__c should be updated with the file URL');
        System.debug('Attachment Link: ' + quote.Attachment_Link__c);
    }
}