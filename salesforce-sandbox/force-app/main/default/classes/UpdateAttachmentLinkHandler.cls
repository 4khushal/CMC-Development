public class UpdateAttachmentLinkHandler {
    public static void processQuoteAttachments(Set<Id> quoteIdsToProcess) {
        List<ContentDocumentLink> docLinks = [
            SELECT ContentDocumentId, LinkedEntityId 
            FROM ContentDocumentLink
            WHERE LinkedEntityId IN :quoteIdsToProcess
        ];
        
        if (docLinks.isEmpty()) {
            System.debug('No ContentDocumentLink records found.');
            return;
        }
        
        Set<Id> contentDocumentIds = new Set<Id>();
        for (ContentDocumentLink docLink : docLinks) {
            contentDocumentIds.add(docLink.ContentDocumentId);
        }
        
        List<ContentDocument> contentDocuments = [
            SELECT Id, LatestPublishedVersionId
            FROM ContentDocument
            WHERE Id IN :contentDocumentIds
        ];
        
        List<ContentVersion> contentVersions = [
            SELECT Id, ContentDocumentId, Title, FileType
            FROM ContentVersion
            WHERE ContentDocumentId IN :contentDocumentIds
        ];
        
        // Map to store ContentDocumentId -> Distribution URL
        Map<Id, String> distributionUrlMap = new Map<Id, String>();
        for (ContentVersion cv : contentVersions) {
            List<ContentDistribution> existingDistributions = [
                SELECT Id, DistributionPublicUrl
                FROM ContentDistribution
                WHERE ContentVersionId = :cv.Id
                LIMIT 1
            ];
            
            // If a distribution already exists, use it; otherwise, create a new one
            if (!existingDistributions.isEmpty()) {
                distributionUrlMap.put(cv.ContentDocumentId, existingDistributions[0].DistributionPublicUrl);
            } else {
                ContentDistribution cd = new ContentDistribution(
                    ContentVersionId = cv.Id,
                    Name = cv.Title,
                    PreferencesAllowOriginalDownload = true
                );
                insert cd;
                
                // Get the public URL after insertion
                cd = [SELECT DistributionPublicUrl FROM ContentDistribution WHERE Id = :cd.Id LIMIT 1];
                distributionUrlMap.put(cv.ContentDocumentId, cd.DistributionPublicUrl);
            }
        }
        
        Map<Id, String> quoteFileUrlMap = new Map<Id, String>();
        for (ContentDocumentLink docLink : docLinks) {
            if (distributionUrlMap.containsKey(docLink.ContentDocumentId)) {
                quoteFileUrlMap.put(docLink.LinkedEntityId, distributionUrlMap.get(docLink.ContentDocumentId));
            }
        }
        
        Set<Id> processedQuotes = new Set<Id>();
        List<Quote> quotesToUpdate = new List<Quote>();
        
        for (Quote q : [SELECT Id, Attachment_Link__c FROM Quote WHERE Id IN :quoteIdsToProcess]) {
            if (quoteFileUrlMap.containsKey(q.Id) && !processedQuotes.contains(q.Id)) {
                q.Attachment_Link__c = quoteFileUrlMap.get(q.Id);
                quotesToUpdate.add(q);
                processedQuotes.add(q.Id);
            }
        }  
        
        if (!quotesToUpdate.isEmpty()) {
            try {
                update quotesToUpdate;
                System.debug('Updated Quotes: ' + quotesToUpdate);
            } catch (DmlException e) {
                System.debug('Error updating Quotes: ' + e.getMessage());
            }
        } else {
            System.debug('No Quotes were updated.');
        }
    }

}