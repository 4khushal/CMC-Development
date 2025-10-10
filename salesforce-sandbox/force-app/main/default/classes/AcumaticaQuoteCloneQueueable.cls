public class AcumaticaQuoteCloneQueueable implements Queueable, Database.AllowsCallouts {
    private String quoteJson;
    private String quoteLineItemJson;

    // Constructor
    public AcumaticaQuoteCloneQueueable(String quoteJson, String quoteLineItemJson) {
        this.quoteJson = quoteJson;
        this.quoteLineItemJson = quoteLineItemJson;
    }

    // Queueable execute method
    public void execute(QueueableContext context) {
        /*List<Quote> quoteList = (List<Quote>) JSON.deserialize(quoteJson, List<Quote>.class);
        try {
            if (quoteList.isEmpty()) {
                throw new IllegalArgumentException('JSON does not contain Quote data.');
            }

            String payload = AcumaticaQuoteClass.constructQuotePayload(quoteList);
            System.debug('InsertQT Future Class - Payload: ' + payload);

            // Make HTTP request
            String endpoint = AcumaticaIntegrationUtility.ACUMATICA_ENDPOINT+'entity/Salesforce/20.200.001/SalesOrder';
            HttpResponse responseInsert = AcumaticaIntegrationUtility.makeHttpRequest(endpoint, 'PUT', payload);
            AcumaticaIntegrationUtility.handleResponse(responseInsert, quoteList,'acumaticaQuoteUpsert');
            if (responseInsert.getStatusCode() == 200 && quoteLineItemJson != null && quoteLineItemJson != '[]') {
                System.enqueueJob(new AcumaticaQuoteLineItemCloneQueueable(quoteLineItemJson));
            }

        } catch (Exception e) {
            AcumaticaIntegrationUtility.handleQuoteException(quoteList,e,'acumaticaQuoteUpsert-catch');
        }*/
        AcumaticaQuoteClass.acumaticaQuoteUpsert(quoteJson);
        if (quoteLineItemJson != null && quoteLineItemJson != '[]') {
            System.enqueueJob(new AcumaticaQuoteLineItemCloneQueueable(quoteLineItemJson));
        }
    }

    // Invocable method for Flow
    @InvocableMethod(label='Sync Quote and Line Items to Acumatica' description='Quote Clone Queueable')
    public static void syncQuoteToAcumatica(List<FlowInput> inputList) {
        String quoteJson = '';
        String quoteLineItemJson = '';
        for (FlowInput input : inputList) {
            quoteJson = JSON.serialize(input.quoteList);
            quoteLineItemJson = JSON.serialize(input.quoteLineItemList);
        }
        System.enqueueJob(new AcumaticaQuoteCloneQueueable(quoteJson, quoteLineItemJson));
    }

    // Invocable variable class for Flow input
    public class FlowInput {
        @InvocableVariable(label='Quote List' required=true)
        public List<Quote> quoteList;

        @InvocableVariable(label='Quote Line Item List')
        public List<QuoteLineItem> quoteLineItemList;
    }
}