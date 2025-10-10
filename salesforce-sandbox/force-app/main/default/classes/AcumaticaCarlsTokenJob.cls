public class AcumaticaCarlsTokenJob implements Schedulable {
    public void execute(SchedulableContext ctx) {
       
        Acumatica_SF_Connector.Login();
       
    }
}