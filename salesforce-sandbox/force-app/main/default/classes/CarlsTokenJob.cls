public class CarlsTokenJob implements Schedulable {
    public void execute(SchedulableContext ctx) {
       
        SF_Connector.Login();
       
    }
}