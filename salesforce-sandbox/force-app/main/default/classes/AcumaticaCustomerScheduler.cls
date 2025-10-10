/**
 * Test Class: AcumaticaIntegrationControllerTest
 */
public class AcumaticaCustomerScheduler implements Schedulable, Database.AllowsCallouts {
    
    public void execute(SchedulableContext sc) {
        Acumatica_Integration__c acumaticaSetting = Acumatica_Integration__c.getInstance();
        
        DateTime startDate = Date.today();
        if(acumaticaSetting.Fetch_Acumatica_Customer_From__c != null) {
            startDate = acumaticaSetting.Fetch_Acumatica_Customer_From__c;
        }
        DateTime endDate = startDate.addDays(1);
        DateTime finalDate = Date.today().addDays(1);
        
        string strHeaderCookie = '';
        if(!Test.isRunningTest()) {
            strHeaderCookie = IntegrationUtility.loginAcumatica(); 
        } else {
            strHeaderCookie = '.ASPXAUTH=E4AE70BEEC0CDB066CA7897C570AA828D3220BB0466FC840AA1C366005FB381699DC665796FF14473B991D507F98DDB8DC963D604320D8A7D6152F6727C5FA895386625999C8D8C52EAA09148702C07CA81FC88BF7EA3CA35EA1D4BD2574780A3F76CE8CCBE9E54BF3A86A29916051E15092F3481503A378B6880DE16EC69EDDD92DF6C1DDD56719E06F6263406099889E78A5B3; ASP.NET_SessionId=jhk3p0vwarvadr44ey2jejrd; CompanyID=Sandbox; Locale=TimeZone=GMTM0800A&Culture=en-US; UserBranch=1; requestid=6AFC26C2240AA48111ECE942B40F6AEE; requeststat=+st:1833+sc:~/entity/auth/login+start:637905201249665390+tg:';
        }

        AcumaticaCustomerBatch objBatch = new AcumaticaCustomerBatch(startDate, endDate, finalDate, strHeaderCookie);
        Database.executeBatch(objBatch);
    }
}