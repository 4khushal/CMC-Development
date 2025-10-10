public class LeadSendingToMarketingCloudSoapApi {
    
    private static String Apitoken;

    private static String GetToken() {
        if (Apitoken == null) {
            List<Marketing_Cloud_Token__c> tokenvalue = [SELECT Id, Marketing_Cloud_Token_Value__c FROM Marketing_Cloud_Token__c LIMIT 1];
            if (!tokenvalue.isEmpty()) {
                Apitoken = tokenvalue[0].Marketing_Cloud_Token_Value__c;
            }
        }
        return Apitoken;
    }

    @future(callout=true)
    public static void updateSubscriberStatus(Set<String> leadIds) {
        try {
            List<Lead> leads = [SELECT Id, Email, Subscriber_Key1__c, Unsubscribe__c FROM Lead WHERE Id IN :leadIds];

            if (leads.isEmpty()) {
                System.debug('No leads found for callout.');
                return;
            }

            Salesforce_To_Marketing_Cloud__c SFMC = Salesforce_To_Marketing_Cloud__c.getInstance();
            for (Lead lead : leads) {
                String token = GetToken();
                if (String.isEmpty(token)) {
                    System.debug('Error: Access token is missing or invalid.');
                    continue;
                }

                String soapRequest = buildSoapRequest(lead.Email, lead.Subscriber_Key1__c, lead.Unsubscribe__c, token);
                String endpointUrl = 'https://' + SFMC.Sub_Domain__c + '.soap.marketingcloudapis.com/Service.asmx';

                HttpRequest req = new HttpRequest();
                req.setEndpoint(endpointUrl);
                req.setMethod('POST');
                req.setHeader('Content-Type', 'text/xml');
                req.setHeader('SOAPAction', 'Update');
                req.setBody(soapRequest);
                req.setHeader('Authorization', 'Bearer ' + token);

                Http http = new Http();
                HttpResponse res = http.send(req);

                if (res.getStatusCode() == 200) {
                    System.debug('Response Body: ' + res.getBody());
                    system.debug('Successfully Worked');
                } else {
                    System.debug('Error: ' + res.getBody());
                }
            }
        } catch (Exception e) {
            System.debug('Catch error: ' + e.getMessage());
        }
    }

    private static String buildSoapRequest(String email, String subscriberKey, Boolean unsubscribeStatus, String token) {
        Salesforce_To_Marketing_Cloud__c SFMC = Salesforce_To_Marketing_Cloud__c.getInstance();
        String status = unsubscribeStatus ? 'Unsubscribed' : 'Active';

        String soapBody = '<?xml version="1.0" encoding="UTF-8"?>' +
            '<s:Envelope xmlns:s="http://www.w3.org/2003/05/soap-envelope" ' +
            'xmlns:a="http://schemas.xmlsoap.org/ws/2004/08/addressing" ' +
            'xmlns:u="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-utility-1.0.xsd">' +
            '<s:Header>' +
            '<a:Action s:mustUnderstand="1">Update</a:Action>' +
            '<a:To s:mustUnderstand="1">https://' + SFMC.Sub_Domain__c + '.soap.marketingcloudapis.com/Service.asmx</a:To>' +
            '<fueloauth xmlns="http://exacttarget.com">' + token + '</fueloauth>' +
            '</s:Header>' +
            '<s:Body xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">' +
            '<UpdateRequest xmlns="http://exacttarget.com/wsdl/partnerAPI">' +
            '<Options></Options>' +
            '<Objects xsi:type="Subscriber">' +
            '<EmailAddress>' + email + '</EmailAddress>' +
            '<SubscriberKey>' + subscriberKey + '</SubscriberKey>' +
            '<Status>' + status + '</Status>' +
            '</Objects>' +
            '</UpdateRequest>' +
            '</s:Body>' +
            '</s:Envelope>';

        return soapBody;
    }
}