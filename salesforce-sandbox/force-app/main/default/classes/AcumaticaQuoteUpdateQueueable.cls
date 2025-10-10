public class AcumaticaQuoteUpdateQueueable implements Queueable {
    private String jsonString;
    
    public AcumaticaQuoteUpdateQueueable(String jsonString) {
        this.jsonString = jsonString;
    }
    
    public void execute(QueueableContext context) {
        try {
            List<Quote> qtList = (List<Quote>)Json.deserialize(jsonString,List<Quote>.class);
            update qtList;
        } catch (Exception e) {
            System.debug('Exception updating Quote: ' + e.getMessage());
        }
    }
}


