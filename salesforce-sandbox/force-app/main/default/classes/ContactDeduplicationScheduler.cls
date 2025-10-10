public class ContactDeduplicationScheduler implements  System.Schedulable {
    public void execute(SchedulableContext sc) {
        // Run the batch job
        Integer batchSize = 200; // You can set this to any appropriate value
        ContactDeduplicationBatch batch = new ContactDeduplicationBatch(batchSize);
        Database.executeBatch(batch, batchSize);
    }
}