public class SF_Connector {
    @future (callout=true)
		public static void Login()
    {
        HTTP http=new HTTP();
        HTTPRequest request=new HTTPRequest();
        //request.setEndpoint('https://carlsbadmfg-sandbox.acumatica.com/identity/connect/token');
        request.setEndpoint('https://carlsbadmfg.acumatica.com/identity/connect/token');
       request.setMethod('POST');
        request.setHeader('Content-Type','application/x-www-form-urlencoded');
        //Sandbox
        //request.setBody('grant_type=password' + '&username=sureshd' + '&password=Sur12CMC!'+ '&client_id=EC825C30-1D97-9F06-61A2-4D29D3E1165F@CMC Production'+ '&client_secret=sOL2lW6FKQxKJgiIHaa22g&scope=api');
        //Live
        request.setBody('grant_type=password' + '&username=sureshd' + '&password=Sur123CMC!'+ '&client_id=76C59F86-2F24-70FE-F2EF-748DD9B1E3AA@CMC Production'+ '&client_secret=ID57faF6sSke9BiSgZwMgA&scope=api');
        HTTPResponse response=http.send(request);
        System.debug('Login----------------------------------------------');
      System.debug('Body ' + response.getBody());
       System.debug('Status ' + response.getStatus());
       System.debug('Status code ' + response.getStatusCode());
        System.debug('End Login----------------------------------------------');
        String strResponse = response.getBody();
        Map<String,Object> newMap = (Map<String, Object>)JSON.deserializeUntyped(strResponse);
        //String tkn = (List<Object>) newMap.get('value');
        string tkn= String.valueOf(newMap.get('access_token'));
        System.debug('token ' + tkn);
        Carls_Token__c c = [SELECT Carls_Token_Value__c FROM Carls_Token__c limit 1];
        c.Carls_Token_Value__c = tkn;
		update c;
        
    }
    
    public void Logout()
    {
         HTTP http=new HTTP();
        HTTPRequest request=new HTTPRequest();
        //request.setEndpoint('https://carlsbadmfg-sandbox.acumatica.com/entity/auth/logout');
        request.setEndpoint('https://carlsbadmfg.acumatica.com/entity/auth/logout');
       request.setMethod('POST');  
         request.setBody('{}');
        request.setHeader('Content-Type', 'application/json;charset=UTF-8');
        HTTPResponse response=http.send(request);
        // Parse the JSON response
		//if (response.getStatusCode() == 204) {
    		//System.debug('The status code returned was : ' + response.getStatusCode() + ' ' + response.getStatus());
           // return response.getStatusCode()+'';
		//} else {
    		//System.debug('Some error to API Call');
            //return 'Not Logout '+response.getStatusCode();
		//}
    }
}