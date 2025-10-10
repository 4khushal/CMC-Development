public class AcumaticaQuoteLineItemCloneQueueable implements Queueable, Database.AllowsCallouts {
    private String quoteLineItemJson;

    public AcumaticaQuoteLineItemCloneQueueable(String quoteLineItemJson) {
        this.quoteLineItemJson = quoteLineItemJson;
    }

    public void execute(QueueableContext context) {
        // Use the new Queueable approach instead of future method
        System.enqueueJob(new AcumaticaQuoteLineItemInsertQueueable(quoteLineItemJson));
    }
}