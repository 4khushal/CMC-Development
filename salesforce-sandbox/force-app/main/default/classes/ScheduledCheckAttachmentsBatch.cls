public class ScheduledCheckAttachmentsBatch implements Schedulable {
    public void execute(SchedulableContext context) {
        // Step 1: Query recent Quote records (adjust time frame as needed)
        List<Quote> recentQuotes = [
            SELECT Id
            FROM Quote
            WHERE Attachment_Updated__c = false AND Status = 'New'

        ];

        // Step 2: Collect Quote IDs for checking attachments
        Set<Id> quoteIds = new Set<Id>();
        for (Quote quote : recentQuotes) {
            quoteIds.add(quote.Id);
        }

        if (!quoteIds.isEmpty()) {
            // Step 3: Query ContentDocumentLink records linked to these Quote IDs
            List<ContentDocumentLink> linkedDocuments = [
                SELECT LinkedEntityId
                FROM ContentDocumentLink
                WHERE LinkedEntityId IN :quoteIds
            ];

            // Step 4: Prepare the list of Quote records to update
            Set<Id> quotesWithAttachments = new Set<Id>();
            for (ContentDocumentLink link : linkedDocuments) {
                quotesWithAttachments.add(link.LinkedEntityId);
            }

            if (!quotesWithAttachments.isEmpty()) {
                List<Quote> quotesToUpdate = [SELECT Id FROM Quote WHERE Id IN :quotesWithAttachments];
                for (Quote quote : quotesToUpdate) {
                    quote.Attachment_Updated__c = true;
                }
                update quotesToUpdate;
            }
        }
    }
}