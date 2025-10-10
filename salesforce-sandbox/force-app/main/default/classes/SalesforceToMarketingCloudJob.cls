public class SalesforceToMarketingCloudJob implements Schedulable {
    public void execute(SchedulableContext ctx) {
       
        SalesforceToMarketingCloudToken.GenerateToken();
       
    }
}