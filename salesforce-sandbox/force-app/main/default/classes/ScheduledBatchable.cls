global class ScheduledBatchable implements Schedulable {
   global void execute(SchedulableContext sc) {
      LeadConvert b = new LeadConvert(); 
      Database.executeBatch(b);
   }
}