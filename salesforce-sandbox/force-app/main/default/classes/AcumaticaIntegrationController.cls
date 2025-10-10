/**
 * Test Class: AcumaticaIntegrationControllerTest
 */
public class AcumaticaIntegrationController {
    
    public static void getAllCustomerClass(string strHeaderCookie) {
        try {
            // string strHeaderCookie = '';
            // if(!Test.isRunningTest()) {
            //     strHeaderCookie = IntegrationUtility.loginAcumatica(); 
            // } else {
            //     strHeaderCookie = '.ASPXAUTH=E4AE70BEEC0CDB066CA7897C570AA828D3220BB0466FC840AA1C366005FB381699DC665796FF14473B991D507F98DDB8DC963D604320D8A7D6152F6727C5FA895386625999C8D8C52EAA09148702C07CA81FC88BF7EA3CA35EA1D4BD2574780A3F76CE8CCBE9E54BF3A86A29916051E15092F3481503A378B6880DE16EC69EDDD92DF6C1DDD56719E06F6263406099889E78A5B3; ASP.NET_SessionId=jhk3p0vwarvadr44ey2jejrd; CompanyID=Sandbox; Locale=TimeZone=GMTM0800A&Culture=en-US; UserBranch=1; requestid=6AFC26C2240AA48111ECE942B40F6AEE; requeststat=+st:1833+sc:~/entity/auth/login+start:637905201249665390+tg:';
            // }
            
            System.debug('====strHeaderCookie====' + strHeaderCookie);
            if(Test.isRunningTest() || String.isNotBlank(strHeaderCookie)) {
                string endpointParameters = '';
                HTTPResponse response = IntegrationUtility.getResponseFromAPI('', 'GET', 'CUSTOMER_CLASS', endpointParameters, strHeaderCookie);
                System.debug('====Response Customer Class===' + response);
                System.debug('====Response Body Customer Class===' + response.getBody());
                System.debug('====Response Status Code Customer Class===' + response.getStatusCode());
                if(response.getStatusCode() == 200) {
                    List<IntegrationUtility.CustomerClassResponseWrapper> customerClassResponseWrapperList = (List<IntegrationUtility.CustomerClassResponseWrapper>)JSON.deserialize(response.getBody(), List<IntegrationUtility.CustomerClassResponseWrapper>.Class);
                    if(customerClassResponseWrapperList != null && customerClassResponseWrapperList.size() > 0) {
                        List<Customer_Class__c> ccToBeUpsertList = new List<Customer_Class__c>();
                        for(IntegrationUtility.CustomerClassResponseWrapper ccRecordWrapper : customerClassResponseWrapperList) {
                            Customer_Class__c ccRecord = new Customer_Class__c();    
                            
                            ccRecord.Class_Id__c = ccRecordWrapper.ClassID != null ? ccRecordWrapper.ClassID.value : '';
                            
                            ccRecord.Acumatica_Id__c = ccRecordWrapper.id;
                            ccRecord.Note__c = ccRecordWrapper.Note != null ? ccRecordWrapper.Note.value : '';
                            ccRecord.ARAccount__c = ccRecordWrapper.ARAccount != null ? ccRecordWrapper.ARAccount.value : '';
                            ccRecord.AR_Subaccount__c = ccRecordWrapper.ARSubaccount != null ? ccRecordWrapper.ARSubaccount.value : '';
                            ccRecord.Auto_Apply_Payments__c = ccRecordWrapper.AutoApplyPayments != null ? ccRecordWrapper.AutoApplyPayments.value : false;
                            ccRecord.Cash_Discount_Account__c = ccRecordWrapper.CashDiscountAccount != null ? ccRecordWrapper.CashDiscountAccount.value : '';
                            ccRecord.Cash_Discount_Subaccount__c = ccRecordWrapper.CashDiscountSubaccount != null ? ccRecordWrapper.CashDiscountSubaccount.value : '';
                            ccRecord.COGS_Account__c = ccRecordWrapper.COGSAccount != null ? ccRecordWrapper.COGSAccount.value : '';
                            ccRecord.COGS_Subaccount__c = ccRecordWrapper.COGSSubaccount != null ? ccRecordWrapper.COGSSubaccount.value : '';
                            ccRecord.Country__c = ccRecordWrapper.Country != null ? ccRecordWrapper.Country.value : '';
                            ccRecord.Created_Date_Time__c = ccRecordWrapper.CreatedDateTime != null && String.isNotBlank(ccRecordWrapper.CreatedDateTime.value) ? DateTime.valueOfGmt(ccRecordWrapper.CreatedDateTime.value.replace('T', ' ')) : null;
                            ccRecord.Credit_Days_Past_Due__c = ccRecordWrapper.CreditDaysPastDue != null ? ccRecordWrapper.CreditDaysPastDue.value : null;
                            ccRecord.Credit_Limit__c = ccRecordWrapper.CreditLimit != null ? ccRecordWrapper.CreditLimit.value : null;
                            ccRecord.Credit_Verification__c = ccRecordWrapper.CreditVerification != null ? ccRecordWrapper.CreditVerification.value : '';
                            ccRecord.Currency_ID__c = ccRecordWrapper.CurrencyID != null ? ccRecordWrapper.CurrencyID.value : '';
                            ccRecord.Currency_Rate_Type__c = ccRecordWrapper.CurrencyRateType != null ? ccRecordWrapper.CurrencyRateType.value : '';
                            ccRecord.Default_Location_ID_from_Branch__c = ccRecordWrapper.DefaultLocationIDfromBranch != null ? ccRecordWrapper.DefaultLocationIDfromBranch.value : false;
                            // ccRecord.Default_Restriction_Group__c = ccRecordWrapper.DefaultRestrictionGroup != null ? ccRecordWrapper.DefaultRestrictionGroup.value : false;
                            ccRecord.Description__c = ccRecordWrapper.Description != null ? ccRecordWrapper.Description.value : '';
                            ccRecord.Discount_Account__c = ccRecordWrapper.DiscountAccount != null ? ccRecordWrapper.DiscountAccount.value : '';
                            ccRecord.Discount_Subaccount__c = ccRecordWrapper.DiscountSubaccount != null ? ccRecordWrapper.DiscountSubaccount.value : '';
                            ccRecord.Enable_Currency_Override__c = ccRecordWrapper.EnableCurrencyOverride != null ? ccRecordWrapper.EnableCurrencyOverride.value : false;
                            ccRecord.Enable_Rate_Override__c = ccRecordWrapper.EnableRateOverride != null ? ccRecordWrapper.EnableRateOverride.value : false;
                            ccRecord.Enable_Write_Offs__c = ccRecordWrapper.EnableWriteOffs != null ? ccRecordWrapper.EnableWriteOffs.value : false;
                            ccRecord.Entity_Usage_Type__c = ccRecordWrapper.EntityUsageType != null ? ccRecordWrapper.EntityUsageType.value : '';
                            ccRecord.Freight_Account__c = ccRecordWrapper.FreightAccount != null ? ccRecordWrapper.FreightAccount.value : '';
                            ccRecord.Freight_Subaccount__c = ccRecordWrapper.FreightSubaccount != null ? ccRecordWrapper.FreightSubaccount.value : '';
                            ccRecord.Group_Document_Discount_Limit__c = ccRecordWrapper.GroupDocumentDiscountLimit != null ? ccRecordWrapper.GroupDocumentDiscountLimit.value : null;
                            ccRecord.Last_Modified_Date_Time__c = ccRecordWrapper.LastModifiedDateTime != null && String.isNotBlank(ccRecordWrapper.LastModifiedDateTime.value) ? DateTime.valueOfGmt(ccRecordWrapper.LastModifiedDateTime.value.replace('T', ' ')) : null;
                            ccRecord.Misc_Account__c = ccRecordWrapper.MiscAccount != null ? ccRecordWrapper.MiscAccount.value : '';
                            ccRecord.Misc_Subaccount__c = ccRecordWrapper.MiscSubaccount != null ? ccRecordWrapper.MiscSubaccount.value : '';
                            ccRecord.Multi_Currency_Statements__c = ccRecordWrapper.MultiCurrencyStatements != null ? ccRecordWrapper.MultiCurrencyStatements.value : false;
                            ccRecord.Over_Limit_Amount__c = ccRecordWrapper.OverLimitAmount != null ? ccRecordWrapper.OverLimitAmount.value : null;
                            ccRecord.Payment_Method__c = ccRecordWrapper.PaymentMethod != null ? ccRecordWrapper.PaymentMethod.value : '';
                            ccRecord.Prepayment_Account__c = ccRecordWrapper.PrepaymentAccount != null ? ccRecordWrapper.PrepaymentAccount.value : '';
                            ccRecord.Prepayment_Subaccount__c = ccRecordWrapper.PrepaymentSubaccount != null ? ccRecordWrapper.PrepaymentSubaccount.value : '';
                            ccRecord.Print_Dunning_Letters__c = ccRecordWrapper.PrintDunningLetters != null ? ccRecordWrapper.PrintDunningLetters.value : false;
                            ccRecord.Print_Invoices__c = ccRecordWrapper.PrintInvoices != null ? ccRecordWrapper.PrintInvoices.value : false;
                            ccRecord.Print_Statements__c = ccRecordWrapper.PrintStatements != null ? ccRecordWrapper.PrintStatements.value : false;
                            ccRecord.Require_Entity_Usage_Type__c = ccRecordWrapper.RequireEntityUsageType != null ? ccRecordWrapper.RequireEntityUsageType.value : false;
                            ccRecord.Require_Tax_Zone__c = ccRecordWrapper.RequireTaxZone != null ? ccRecordWrapper.RequireTaxZone.value : false;
                            ccRecord.Sales_Account__c = ccRecordWrapper.SalesAccount != null ? ccRecordWrapper.SalesAccount.value : '';
                            ccRecord.Salesperson_ID__c = ccRecordWrapper.SalespersonID != null ? ccRecordWrapper.SalespersonID.value : '';
                            ccRecord.Sales_Subaccount__c = ccRecordWrapper.SalesSubaccount != null ? ccRecordWrapper.SalesSubaccount.value : '';
                            ccRecord.Send_Dunning_Letters_by_Email__c = ccRecordWrapper.SendDunningLettersbyEmail != null ? ccRecordWrapper.SendDunningLettersbyEmail.value : false;
                            ccRecord.Send_Invoices_by_Email__c = ccRecordWrapper.SendInvoicesbyEmail != null ? ccRecordWrapper.SendInvoicesbyEmail.value : false;
                            ccRecord.Send_Statements_By_Email__c = ccRecordWrapper.SendStatementsByEmail != null ? ccRecordWrapper.SendStatementsByEmail.value : false;
                            ccRecord.Shipping_Rule__c = ccRecordWrapper.ShippingRule != null ? ccRecordWrapper.ShippingRule.value : '';
                            ccRecord.Shipping_Terms__c = ccRecordWrapper.ShippingTerms != null ? ccRecordWrapper.ShippingTerms.value : '';
                            ccRecord.Ship_Via__c = ccRecordWrapper.ShipVia != null ? ccRecordWrapper.ShipVia.value : '';
                            ccRecord.Statement_Cycle_ID__c = ccRecordWrapper.StatementCycleID != null ? ccRecordWrapper.StatementCycleID.value : '';
                            ccRecord.Statement_Type__c = ccRecordWrapper.StatementType != null ? ccRecordWrapper.StatementType.value : '';
                            ccRecord.Terms__c = ccRecordWrapper.Terms != null ? ccRecordWrapper.Terms.value : '';
                            ccRecord.Unrealized_Gain_Account__c = ccRecordWrapper.UnrealizedGainAccount != null ? ccRecordWrapper.UnrealizedGainAccount.value : '';
                            ccRecord.Unrealized_Gain_Subaccount__c = ccRecordWrapper.UnrealizedGainSubaccount != null ? ccRecordWrapper.UnrealizedGainSubaccount.value : '';
                            ccRecord.Unrealized_Loss_Account__c = ccRecordWrapper.UnrealizedLossAccount != null ? ccRecordWrapper.UnrealizedLossAccount.value : '';
                            ccRecord.Unrealized_Loss_Subaccount__c = ccRecordWrapper.UnrealizedLossSubaccount != null ? ccRecordWrapper.UnrealizedLossSubaccount.value : '';
                            ccRecord.Write_Off_Limit__c = ccRecordWrapper.WriteOffLimit != null ? ccRecordWrapper.WriteOffLimit.value : null;
                            
                            ccToBeUpsertList.add(ccRecord);
                        }
                    
                        System.debug('=====ccToBeUpsertList====' + ccToBeUpsertList);
                        System.debug('=====ccToBeUpsertList.size====' + ccToBeUpsertList.size());
                        
                        // Boolean isLogout = IntegrationUtility.logoutAcumatica(strHeaderCookie); 
                        // System.debug('====isLogout====' + isLogout);
                        
                        if(ccToBeUpsertList.size() > 0) {
                            Schema.SObjectField ftoken = Customer_Class__c.Fields.Class_Id__c;
                            Database.UpsertResult[] srList = Database.upsert(ccToBeUpsertList, ftoken, false);
                            Set<Id> ccIdSet = new Set<Id>();
                            for (Database.UpsertResult sr : srList) {
                                if (sr.isSuccess()) {
                                    ccIdSet.add(sr.getId());
                                    // Operation was successful
                                } else {
                                    // Operation failed, so get all errors                
                                    for(Database.Error err : sr.getErrors()) {
                                        System.debug('error has occurred.' + err.getStatusCode() + ': ' + err.getMessage());                    
                                        System.debug('fields that affected this error: ' + err.getFields());
                                        
                                    }
                                }
                            }
                        }
                    }
                }
            }   
        } catch(Exception ex) {
            System.debug('====Error Msg====' + ex.getMessage() + '===Error Line Number====' + ex.getLineNumber());
        }
    }
    
    public static void getAllCustomer(string endpointParameters, string strHeaderCookie) {
        try {
            // string strHeaderCookie = '';
            // if(!Test.isRunningTest()) {
            //     strHeaderCookie = IntegrationUtility.loginAcumatica(); 
            // } else {
            //     strHeaderCookie = '.ASPXAUTH=E4AE70BEEC0CDB066CA7897C570AA828D3220BB0466FC840AA1C366005FB381699DC665796FF14473B991D507F98DDB8DC963D604320D8A7D6152F6727C5FA895386625999C8D8C52EAA09148702C07CA81FC88BF7EA3CA35EA1D4BD2574780A3F76CE8CCBE9E54BF3A86A29916051E15092F3481503A378B6880DE16EC69EDDD92DF6C1DDD56719E06F6263406099889E78A5B3; ASP.NET_SessionId=jhk3p0vwarvadr44ey2jejrd; CompanyID=Sandbox; Locale=TimeZone=GMTM0800A&Culture=en-US; UserBranch=1; requestid=6AFC26C2240AA48111ECE942B40F6AEE; requeststat=+st:1833+sc:~/entity/auth/login+start:637905201249665390+tg:';
            // }
            
            System.debug('====strHeaderCookie====' + strHeaderCookie);
            if(Test.isRunningTest() || String.isNotBlank(strHeaderCookie)) {
                // string strStartDate = '2022-03-01';
                // string strEndDate = '2022-07-31';
                // string endpointParameters = '$filter=LastModifiedDateTime%20ge%20datetimeoffset\'' + strStartDate + '\'%20and%20LastModifiedDateTime%20le%20datetimeoffset\'' + strEndDate + '\'&$expand=BillingContact,BillingContact/Address,Contacts,Contacts/Contact,Contacts/Contact/Address,MainContact,MainContact/Address,PrimaryContact,PrimaryContact/Address,ShippingContact,ShippingContact/Address,Location';
                HTTPResponse response = IntegrationUtility.getResponseFromAPI('', 'GET', 'CUSTOMER', endpointParameters, strHeaderCookie);
                System.debug('====Response Customer===' + response);
                System.debug('====Response Body Customer===' + response.getBody());
                System.debug('====Response Status Code Customer===' + response.getStatusCode());
                if(response.getStatusCode() == 200) {
                    List<IntegrationUtility.CustomerResponseWrapper> customerResponseWrapperList = (List<IntegrationUtility.CustomerResponseWrapper>)JSON.deserialize(response.getBody(), List<IntegrationUtility.CustomerResponseWrapper>.Class);
                    if(customerResponseWrapperList != null && customerResponseWrapperList.size() > 0) {
                        List<Account> accountToBeUpsertList = new List<Account>();
                        Map<string, List<Contact>> accAcumaticaIdToContactListMap = new Map<string, List<Contact>>();
                        for(IntegrationUtility.CustomerResponseWrapper cRecordWrapper : customerResponseWrapperList) {
                            Account accRecord = new Account();   
                            
                            Map<string, Contact> conIdToContactToBeUpsertMap = new Map<string, Contact>();
                            
                            accRecord.Customer_ID__c = cRecordWrapper.CustomerID != null ? cRecordWrapper.CustomerID.value : '';
                            accRecord.Acumatica_Id__c = cRecordWrapper.id;
                            accRecord.Description = cRecordWrapper.Note != null ? cRecordWrapper.Note.value : '';
                            accRecord.Account_Ref__c = cRecordWrapper.AccountRef != null ? cRecordWrapper.AccountRef.value : '';
                            accRecord.Auto_Apply_Payments__c = cRecordWrapper.AutoApplyPayments != null ? cRecordWrapper.AutoApplyPayments.value : false;
                            accRecord.Billing_Address_Override__c = cRecordWrapper.BillingAddressOverride != null ? cRecordWrapper.BillingAddressOverride.value : false;
                            if(cRecordWrapper.BillingContact != null && cRecordWrapper.BillingContact.Address != null) {
                                accRecord.BillingStreet = (cRecordWrapper.BillingContact.Address.AddressLine1 != null ? cRecordWrapper.BillingContact.Address.AddressLine1.value : '') + ' ' +  (cRecordWrapper.BillingContact.Address.AddressLine2 != null ? cRecordWrapper.BillingContact.Address.AddressLine2.value : '');
                                accRecord.BillingCity = cRecordWrapper.BillingContact.Address.City != null ? cRecordWrapper.BillingContact.Address.City.value : '';
                                accRecord.BillingState = cRecordWrapper.BillingContact.Address.State != null ? cRecordWrapper.BillingContact.Address.State.value : '';
                                accRecord.BillingCountry = cRecordWrapper.BillingContact.Address.Country != null ? cRecordWrapper.BillingContact.Address.Country.value : '';
                                accRecord.BillingPostalCode = cRecordWrapper.BillingContact.Address.PostalCode != null ? cRecordWrapper.BillingContact.Address.PostalCode.value : '';
                            }
                            accRecord.Billing_Contact_Override__c = cRecordWrapper.BillingContactOverride != null ? cRecordWrapper.BillingContactOverride.value : false;
                            
                            
                            if(cRecordWrapper.Contacts != null && cRecordWrapper.Contacts.size() > 0) {
                                for(IntegrationUtility.Contacts conWrapper : cRecordWrapper.Contacts) {
                                    if(conWrapper.Contact != null) {
                                        Contact con = new Contact(); 
                                        con.Acumatica_Contact_ID__c = conWrapper.Contact.ContactID != null ? String.valueOf(conWrapper.Contact.ContactID.value) : '';
                                        if(conIdToContactToBeUpsertMap.containsKey(con.Acumatica_Contact_ID__c)) {
                                            con = conIdToContactToBeUpsertMap.get(con.Acumatica_Contact_ID__c);
                                        }
                                        con.Acumatica_Id__c = conWrapper.Contact.id;
                                        con.Note__c = conWrapper.Contact.note != null ? conWrapper.Contact.note.value : '';
                                        
                                        if(conWrapper.Contact.Address != null) {
                                            con.MailingStreet = (conWrapper.Contact.Address.AddressLine1 != null ? conWrapper.Contact.Address.AddressLine1.value : '') + ' ' +  (conWrapper.Contact.Address.AddressLine2 != null ? conWrapper.Contact.Address.AddressLine2.value : '');
                                            con.MailingCity = conWrapper.Contact.Address.City != null ? conWrapper.Contact.Address.City.value : '';
                                            con.MailingState = conWrapper.Contact.Address.State != null ? conWrapper.Contact.Address.State.value : '';
                                            con.MailingCountry = conWrapper.Contact.Address.Country != null ? conWrapper.Contact.Address.Country.value : '';
                                            con.MailingPostalCode = conWrapper.Contact.Address.PostalCode != null ? conWrapper.Contact.Address.PostalCode.value : '';
                                        }
                                        con.Address_Validated__c = conWrapper.Contact.AddressValidated != null ? conWrapper.Contact.AddressValidated.value : false;
                                        
                                        con.Display_Name__c = conWrapper.Contact.DisplayName != null ? conWrapper.Contact.DisplayName.value : '';
                                        con.Email = conWrapper.Contact.Email != null ? conWrapper.Contact.Email.value : '';
                                        con.Fax = conWrapper.Contact.Fax != null ? conWrapper.Contact.Fax.value : '';
                                        con.FirstName = conWrapper.Contact.FirstName != null ? conWrapper.Contact.FirstName.value : '';
                                        con.LastName = conWrapper.Contact.LastName != null ? conWrapper.Contact.LastName.value : '';
                                        con.MiddleName = conWrapper.Contact.MiddleName != null ? conWrapper.Contact.MiddleName.value : '';
                                        con.Job_Title__c = conWrapper.Contact.JobTitle != null ? conWrapper.Contact.JobTitle.value : '';
                                        con.Title = conWrapper.Contact.Title != null ? conWrapper.Contact.Title.value : '';
                                        con.WebSite__c = conWrapper.Contact.WebSite != null ? conWrapper.Contact.WebSite.value : '';
                                        con.Phone1__c = conWrapper.Contact.Phone1 != null ? conWrapper.Contact.Phone1.value : '';
                                        con.Phone1_Type__c = conWrapper.Contact.Phone1Type != null ? conWrapper.Contact.Phone1Type.value : '';
                                        con.Phone2__c = conWrapper.Contact.Phone2 != null ? conWrapper.Contact.Phone2.value : '';
                                        con.Phone2_Type__c = conWrapper.Contact.Phone2Type != null ? conWrapper.Contact.Phone2Type.value : '';
                                        // con.Phone3__c = conWrapper.Contact.Phone3 != null ? conWrapper.Contact.Phone3.value : '';
                                        // con.Phone3_Type__c = conWrapper.Contact.Phone3Type != null ? conWrapper.Contact.Phone3Type.value : '';
                                        con.Primary__c = false;
                                        conIdToContactToBeUpsertMap.put(con.Acumatica_Contact_ID__c, con);
                                    }
                                }
                            }
                            
                            if(cRecordWrapper.PrimaryContact != null && cRecordWrapper.PrimaryContact.ContactID != null) {
                                if(conIdToContactToBeUpsertMap.containsKey(String.valueOf(cRecordWrapper.PrimaryContact.ContactID.value))) {
                                    Contact tempContact = conIdToContactToBeUpsertMap.get(String.valueOf(cRecordWrapper.PrimaryContact.ContactID.value));
                                    
                                    tempContact.Active__c = cRecordWrapper.PrimaryContact.Active != null ? cRecordWrapper.PrimaryContact.Active.value : false;
                                    if(cRecordWrapper.PrimaryContact.Address != null) {
                                        tempContact.MailingStreet = (cRecordWrapper.PrimaryContact.Address.AddressLine1 != null ? cRecordWrapper.PrimaryContact.Address.AddressLine1.value : '') + ' ' +  (cRecordWrapper.PrimaryContact.Address.AddressLine2 != null ? cRecordWrapper.PrimaryContact.Address.AddressLine2.value : '');
                                        tempContact.MailingCity = cRecordWrapper.PrimaryContact.Address.City != null ? cRecordWrapper.PrimaryContact.Address.City.value : '';
                                        tempContact.MailingState = cRecordWrapper.PrimaryContact.Address.State != null ? cRecordWrapper.PrimaryContact.Address.State.value : '';
                                        tempContact.MailingCountry = cRecordWrapper.PrimaryContact.Address.Country != null ? cRecordWrapper.PrimaryContact.Address.Country.value : '';
                                        tempContact.MailingPostalCode = cRecordWrapper.PrimaryContact.Address.PostalCode != null ? cRecordWrapper.PrimaryContact.Address.PostalCode.value : '';
                                    }
                                    
                                    tempContact.Business_Account__c = cRecordWrapper.PrimaryContact.BusinessAccount != null ? cRecordWrapper.PrimaryContact.BusinessAccount.value : '';
                                    tempContact.Company_Name__c = cRecordWrapper.PrimaryContact.CompanyName != null ? cRecordWrapper.PrimaryContact.CompanyName.value : '';
                                    tempContact.Contact_Class__c = cRecordWrapper.PrimaryContact.ContactClass != null ? cRecordWrapper.PrimaryContact.ContactClass.value : '';
                                    tempContact.Contact_Method__c = cRecordWrapper.PrimaryContact.ContactMethod != null ? cRecordWrapper.PrimaryContact.ContactMethod.value : '';
                                    tempContact.Birthdate = cRecordWrapper.PrimaryContact.DateOfBirth != null && String.isNotBlank(cRecordWrapper.PrimaryContact.DateOfBirth.value) ? (Date)DateTime.valueOfGmt(cRecordWrapper.PrimaryContact.DateOfBirth.value.replace('T', ' ')) : null;
                                    tempContact.Display_Name__c = cRecordWrapper.PrimaryContact.DisplayName != null ? cRecordWrapper.PrimaryContact.DisplayName.value : '';
                                    tempContact.Do_Not_Call__c = cRecordWrapper.PrimaryContact.DoNotCall != null ? cRecordWrapper.PrimaryContact.DoNotCall.value : false;
                                    tempContact.Do_Not_Email__c = cRecordWrapper.PrimaryContact.DoNotEmail != null ? cRecordWrapper.PrimaryContact.DoNotEmail.value : false;
                                    tempContact.Do_Not_Fax__c = cRecordWrapper.PrimaryContact.DoNotFax != null ? cRecordWrapper.PrimaryContact.DoNotFax.value : false;
                                    tempContact.Do_Not_Mail__c = cRecordWrapper.PrimaryContact.DoNotMail != null ? cRecordWrapper.PrimaryContact.DoNotMail.value : false;
                                    tempContact.Duplicate__c = cRecordWrapper.PrimaryContact.Duplicate != null ? cRecordWrapper.PrimaryContact.Duplicate.value : '';
                                    tempContact.Duplicate_Found__c = cRecordWrapper.PrimaryContact.DuplicateFound != null ? cRecordWrapper.PrimaryContact.DuplicateFound.value : false;
                                    tempContact.Email = cRecordWrapper.PrimaryContact.Email != null ? cRecordWrapper.PrimaryContact.Email.value : '';
                                    tempContact.Fax = cRecordWrapper.PrimaryContact.Fax != null ? cRecordWrapper.PrimaryContact.Fax.value : '';
                                    tempContact.Fax_Type__c = cRecordWrapper.PrimaryContact.FaxType != null ? cRecordWrapper.PrimaryContact.FaxType.value : '';
                                    tempContact.FirstName = cRecordWrapper.PrimaryContact.FirstName != null ? cRecordWrapper.PrimaryContact.FirstName.value : '';
                                    tempContact.Gender__c = cRecordWrapper.PrimaryContact.Gender != null ? cRecordWrapper.PrimaryContact.Gender.value : '';
                                    tempContact.Image__c = cRecordWrapper.PrimaryContact.Image != null ? cRecordWrapper.PrimaryContact.Image.value : '';
                                    tempContact.Job_Title__c = cRecordWrapper.PrimaryContact.JobTitle != null ? cRecordWrapper.PrimaryContact.JobTitle.value : '';
                                    tempContact.Language_Or_Locale__c = cRecordWrapper.PrimaryContact.LanguageOrLocale != null ? cRecordWrapper.PrimaryContact.LanguageOrLocale.value : '';
                                    tempContact.Acumatica_Last_Modified_Date_Time__c = cRecordWrapper.PrimaryContact.LastModifiedDateTime != null && String.isNotBlank(cRecordWrapper.PrimaryContact.LastModifiedDateTime.value) ? DateTime.valueOfGmt(cRecordWrapper.PrimaryContact.LastModifiedDateTime.value.replace('T', ' ')) : null;
                                    tempContact.LastName = cRecordWrapper.PrimaryContact.LastName != null ? cRecordWrapper.PrimaryContact.LastName.value : '';
                                    tempContact.Marital_Status__c = cRecordWrapper.PrimaryContact.MaritalStatus != null ? cRecordWrapper.PrimaryContact.MaritalStatus.value : '';
                                    tempContact.MiddleName = cRecordWrapper.PrimaryContact.MiddleName != null ? cRecordWrapper.PrimaryContact.MiddleName.value : '';
                                    tempContact.No_Marketing__c = cRecordWrapper.PrimaryContact.NoMarketing != null ? cRecordWrapper.PrimaryContact.NoMarketing.value : false;
                                    tempContact.No_Mass_Mail__c = cRecordWrapper.PrimaryContact.NoMassMail != null ? cRecordWrapper.PrimaryContact.NoMassMail.value : false;
                                    tempContact.Note_ID__c = cRecordWrapper.PrimaryContact.NoteID != null ? cRecordWrapper.PrimaryContact.NoteID.value : '';
                                    tempContact.Override_Account_Address__c = cRecordWrapper.PrimaryContact.OverrideAccountAddress != null ? cRecordWrapper.PrimaryContact.OverrideAccountAddress.value : false;
                                    tempContact.Acumatica_Owner__c = cRecordWrapper.PrimaryContact.Owner != null ? cRecordWrapper.PrimaryContact.Owner.value : '';
                                    tempContact.Owner_Employee_Name__c = cRecordWrapper.PrimaryContact.OwnerEmployeeName != null ? cRecordWrapper.PrimaryContact.OwnerEmployeeName.value : '';
                                    tempContact.Parent_Account__c = cRecordWrapper.PrimaryContact.ParentAccount != null ? cRecordWrapper.PrimaryContact.ParentAccount.value : '';
                                    tempContact.Phone1__c = cRecordWrapper.PrimaryContact.Phone1 != null ? cRecordWrapper.PrimaryContact.Phone1.value : '';
                                    tempContact.Phone1_Type__c = cRecordWrapper.PrimaryContact.Phone1Type != null ? cRecordWrapper.PrimaryContact.Phone1Type.value : '';
                                    tempContact.Phone2__c = cRecordWrapper.PrimaryContact.Phone2 != null ? cRecordWrapper.PrimaryContact.Phone2.value : '';
                                    tempContact.Phone2_Type__c = cRecordWrapper.PrimaryContact.Phone2Type != null ? cRecordWrapper.PrimaryContact.Phone2Type.value : '';
                                    tempContact.Phone3__c = cRecordWrapper.PrimaryContact.Phone3 != null ? cRecordWrapper.PrimaryContact.Phone3.value : '';
                                    tempContact.Phone3_Type__c = cRecordWrapper.PrimaryContact.Phone3Type != null ? cRecordWrapper.PrimaryContact.Phone3Type.value : '';
                                    tempContact.Reason__c = cRecordWrapper.PrimaryContact.Reason != null ? cRecordWrapper.PrimaryContact.Reason.value : '';
                                    tempContact.Source__c = cRecordWrapper.PrimaryContact.Source != null ? cRecordWrapper.PrimaryContact.Source.value : '';
                                    tempContact.Source_Campaign__c = cRecordWrapper.PrimaryContact.SourceCampaign != null ? cRecordWrapper.PrimaryContact.SourceCampaign.value : '';
                                    tempContact.Spouse_Or_Partner_Name__c = cRecordWrapper.PrimaryContact.SpouseOrPartnerName != null ? cRecordWrapper.PrimaryContact.SpouseOrPartnerName.value : '';
                                    tempContact.Status__c = cRecordWrapper.PrimaryContact.Status != null ? cRecordWrapper.PrimaryContact.Status.value : '';
                                    tempContact.Title = cRecordWrapper.PrimaryContact.Title != null ? cRecordWrapper.PrimaryContact.Title.value : '';
                                    tempContact.Type__c = cRecordWrapper.PrimaryContact.Type != null ? cRecordWrapper.PrimaryContact.Type.value : '';
                                    tempContact.WebSite__c = cRecordWrapper.PrimaryContact.WebSite != null ? cRecordWrapper.PrimaryContact.WebSite.value : '';
                                    tempContact.Workgroup__c = cRecordWrapper.PrimaryContact.Workgroup != null ? cRecordWrapper.PrimaryContact.Workgroup.value : '';
                                    tempContact.Workgroup_Description__c = cRecordWrapper.PrimaryContact.WorkgroupDescription != null ? cRecordWrapper.PrimaryContact.WorkgroupDescription.value : '';
                                    tempContact.Primary__c = true;
                                }
                            }
                            
                            if(cRecordWrapper.MainContact != null) {
                                if(cRecordWrapper.MainContact.Address != null) {
                                    accRecord.Main_Contact_Street__c = cRecordWrapper.MainContact.Address.AddressLine1.value + ' ' + cRecordWrapper.MainContact.Address.AddressLine2.value;
                                    accRecord.Main_Contact_City__c = cRecordWrapper.MainContact.Address.City != null ? cRecordWrapper.MainContact.Address.City.value : '';
                                    accRecord.Main_Contact_State__c = cRecordWrapper.MainContact.Address.State != null ? cRecordWrapper.MainContact.Address.State.value : '';
                                    accRecord.Main_Contact_Country__c = cRecordWrapper.MainContact.Address.Country != null ? cRecordWrapper.MainContact.Address.Country.value : '';
                                    accRecord.Main_Contact_Postal_Code__c = cRecordWrapper.MainContact.Address.PostalCode != null ? cRecordWrapper.MainContact.Address.PostalCode.value : '';   
                                }
                                accRecord.Main_Contact_Acumatica_Id__c = cRecordWrapper.MainContact.ContactID != null ? String.valueOf(cRecordWrapper.MainContact.ContactID.value) : '';   
                                accRecord.Main_Contact_Company_Name__c = cRecordWrapper.MainContact.CompanyName != null ? cRecordWrapper.MainContact.CompanyName.value : '';   
                                accRecord.Main_Contact_Display_Name__c = cRecordWrapper.MainContact.DisplayName != null ? cRecordWrapper.MainContact.DisplayName.value : '';   
                                accRecord.Main_Contact_Email__c = cRecordWrapper.MainContact.Email != null ? cRecordWrapper.MainContact.Email.value : '';   
                            }
                            
                            
                            accRecord.Acumatica_Created_Date_Time__c = cRecordWrapper.CreatedDateTime != null && String.isNotBlank(cRecordWrapper.CreatedDateTime.value) ? DateTime.valueOfGmt(cRecordWrapper.CreatedDateTime.value.replace('T', ' ')) : null;
                            accRecord.Currency_ID__c = cRecordWrapper.CurrencyID != null ? cRecordWrapper.CurrencyID.value : '';
                            
                            // Lookup to be filled
                            accRecord.Customer_Class__c = null;
                            accRecord.Name = cRecordWrapper.CustomerName != null ? cRecordWrapper.CustomerName.value : '';
                            accRecord.Enable_Currency_Override__c = cRecordWrapper.EnableCurrencyOverride != null ? cRecordWrapper.EnableCurrencyOverride.value : false;
                            accRecord.Enable_Rate_Override__c = cRecordWrapper.EnableRateOverride != null ? cRecordWrapper.EnableRateOverride.value : false;
                            accRecord.Enable_Write_Offs__c = cRecordWrapper.EnableWriteOffs != null ? cRecordWrapper.EnableWriteOffs.value : false;
                            accRecord.FOB_Point__c = cRecordWrapper.FOBPoint != null ? cRecordWrapper.FOBPoint.value : '';
                            accRecord.Lead_Time_days__c = cRecordWrapper.LeadTimedays != null ? cRecordWrapper.LeadTimedays.value : null;
                            // accRecord.Location
                            // accRecord.LocationName
                            // accRecord.MainContact
                            accRecord.Acumatica_Last_Modified_Date_Time__c = cRecordWrapper.LastModifiedDateTime != null && String.isNotBlank(cRecordWrapper.LastModifiedDateTime.value) ? DateTime.valueOfGmt(cRecordWrapper.LastModifiedDateTime.value.replace('T', ' ')) : null;
                            accRecord.Multi_Currency_Statements__c = cRecordWrapper.MultiCurrencyStatements != null ? cRecordWrapper.MultiCurrencyStatements.value : false;
                            accRecord.Order_Priority__c = cRecordWrapper.OrderPriority != null ? cRecordWrapper.OrderPriority.value : null;
                            // accRecord.ParentRecord
                            accRecord.Price_Class_ID__c = cRecordWrapper.PriceClassID != null ? cRecordWrapper.PriceClassID.value : '';
                            // accRecord.PrimaryContact
                            
                            accRecord.Print_Dunning_Letters__c = cRecordWrapper.PrintDunningLetters != null ? cRecordWrapper.PrintDunningLetters.value : false;
                            accRecord.Print_Invoices__c = cRecordWrapper.PrintInvoices != null ? cRecordWrapper.PrintInvoices.value : false;
                            accRecord.Print_Statements__c = cRecordWrapper.PrintStatements != null ? cRecordWrapper.PrintStatements.value : false;
                            accRecord.Residential_Delivery__c = cRecordWrapper.ResidentialDelivery != null ? cRecordWrapper.ResidentialDelivery.value : false;
                            accRecord.Saturday_Delivery__c = cRecordWrapper.SaturdayDelivery != null ? cRecordWrapper.SaturdayDelivery.value : false;
                            accRecord.Send_Dunning_Letters_by_Email__c = cRecordWrapper.SendDunningLettersbyEmail != null ? cRecordWrapper.SendDunningLettersbyEmail.value : false;
                            accRecord.Send_Invoices_by_Email__c = cRecordWrapper.SendInvoicesbyEmail != null ? cRecordWrapper.SendInvoicesbyEmail.value : false;
                            accRecord.Send_Statements_by_Email__c = cRecordWrapper.SendStatementsbyEmail != null ? cRecordWrapper.SendStatementsbyEmail.value : false;
                            accRecord.Shipping_Address_Override__c = cRecordWrapper.ShippingAddressOverride != null && cRecordWrapper.ShippingAddressOverride.value != null ? cRecordWrapper.ShippingAddressOverride.value : false;
                            accRecord.Shipping_Branch__c = cRecordWrapper.ShippingBranch != null ? cRecordWrapper.ShippingBranch.value : '';
                            if(cRecordWrapper.ShippingContact != null && cRecordWrapper.ShippingContact.Address != null) {
                                accRecord.ShippingStreet = (cRecordWrapper.ShippingContact.Address.AddressLine1 != null ? cRecordWrapper.ShippingContact.Address.AddressLine1.value : '') + ' ' +  (cRecordWrapper.BillingContact.Address.AddressLine2 != null ? cRecordWrapper.BillingContact.Address.AddressLine2.value : '');
                                accRecord.ShippingCity = cRecordWrapper.ShippingContact.Address.City != null ? cRecordWrapper.ShippingContact.Address.City.value : '';
                                accRecord.ShippingState = cRecordWrapper.ShippingContact.Address.State != null ? cRecordWrapper.ShippingContact.Address.State.value : '';
                                accRecord.ShippingCountry = cRecordWrapper.ShippingContact.Address.Country != null ? cRecordWrapper.ShippingContact.Address.Country.value : '';
                                accRecord.ShippingPostalCode = cRecordWrapper.ShippingContact.Address.PostalCode != null ? cRecordWrapper.ShippingContact.Address.PostalCode.value : '';
                            }
                            accRecord.Shipping_Contact_Override__c = cRecordWrapper.ShippingContactOverride != null && cRecordWrapper.ShippingContactOverride.value != null ? cRecordWrapper.ShippingContactOverride.value : false;
                            accRecord.Shipping_Rule__c = cRecordWrapper.ShippingRule != null ? cRecordWrapper.ShippingRule.value : '';
                            accRecord.Shipping_Terms__c = cRecordWrapper.ShippingTerms != null ? cRecordWrapper.ShippingTerms.value : '';
                            accRecord.Shipping_Zone_ID__c = cRecordWrapper.ShippingZoneID != null ? cRecordWrapper.ShippingZoneID.value : '';
                            accRecord.Ship_Via__c = cRecordWrapper.ShipVia != null ? cRecordWrapper.ShipVia.value : '';
                            accRecord.Statement_Cycle_ID__c = cRecordWrapper.StatementCycleID != null ? cRecordWrapper.StatementCycleID.value : '';
                            accRecord.Statement_Type__c = cRecordWrapper.StatementType != null ? cRecordWrapper.StatementType.value : '';
                            accRecord.Status__c = cRecordWrapper.Status != null ? cRecordWrapper.Status.value : '';
                            accRecord.Tax_Registration_ID__c = cRecordWrapper.TaxRegistrationID != null ? cRecordWrapper.TaxRegistrationID.value : '';
                            accRecord.Tax_Zone__c = cRecordWrapper.TaxZone != null ? cRecordWrapper.TaxZone.value : '';
                            accRecord.Terms__c = cRecordWrapper.Terms != null ? cRecordWrapper.Terms.value : '';
                            accRecord.Warehouse_ID__c = cRecordWrapper.WarehouseID != null ? cRecordWrapper.WarehouseID.value : '';
                            accRecord.Write_Off_Limit__c = cRecordWrapper.WriteOffLimit != null ? cRecordWrapper.WriteOffLimit.value : null;
                            
                            // Parent Record, MainContact, Location, PriceClassID, PrimaryContact
                            // ShippingBranch is a another record or a text field?
                            // Custom - Type for Custom?
                            accAcumaticaIdToContactListMap.put(accRecord.Customer_ID__c, conIdToContactToBeUpsertMap.values());
                            accountToBeUpsertList.add(accRecord);
                        }
                    
                        System.debug('=====accountToBeUpsertList====' + accountToBeUpsertList);
                        System.debug('=====accountToBeUpsertList.size====' + accountToBeUpsertList.size());
                        
                        // Boolean isLogout = IntegrationUtility.logoutAcumatica(strHeaderCookie); 
                        // System.debug('====isLogout====' + isLogout);
                        
                        if(accountToBeUpsertList.size() > 0) {
                            Schema.SObjectField accftoken = Account.Fields.Customer_ID__c;
                            Database.UpsertResult[] accsrList = Database.upsert(accountToBeUpsertList, accftoken, false);
                            Set<Id> accIdSet = new Set<Id>();
                            for (Database.UpsertResult sr : accsrList) {
                                if (sr.isSuccess()) {
                                    accIdSet.add(sr.getId());
                                    // Operation was successful
                                } else {
                                    // Operation failed, so get all errors                
                                    for(Database.Error err : sr.getErrors()) {
                                        System.debug('error has occurred.' + err.getStatusCode() + ': ' + err.getMessage());                    
                                        System.debug('fields that affected this error: ' + err.getFields());
                                        
                                    }
                                }
                            }
                            
                            List<Account> accList = [SELECT Id, Customer_ID__c FROM Account WHERE Customer_ID__c IN :accAcumaticaIdToContactListMap.keySet()];
                            List<Contact> contactToBeUpsertedList = new List<Contact>();
                            for(Account acc : accList) {
                                if(String.isNotBlank(acc.Customer_ID__c) && accAcumaticaIdToContactListMap.containsKey(acc.Customer_ID__c)) {
                                    for(Contact con : accAcumaticaIdToContactListMap.get(acc.Customer_ID__c)) {
                                        con.AccountId = acc.Id;
                                        contactToBeUpsertedList.add(con);
                                    }
                                }
                            }
                            
                            System.debug('=====contactToBeUpsertedList====' + contactToBeUpsertedList);
                            System.debug('=====contactToBeUpsertedList.size====' + contactToBeUpsertedList.size());
                        
                            if(contactToBeUpsertedList.size() > 0) {
                                Schema.SObjectField conftoken = Contact.Fields.Acumatica_Contact_ID__c;
                                Database.UpsertResult[] consrList = Database.upsert(contactToBeUpsertedList, conftoken, false);
                                Set<Id> conIdSet = new Set<Id>();
                                for (Database.UpsertResult sr : consrList) {
                                    if (sr.isSuccess()) {
                                        conIdSet.add(sr.getId());
                                        // Operation was successful
                                    } else {
                                        // Operation failed, so get all errors                
                                        for(Database.Error err : sr.getErrors()) {
                                            System.debug('Contact Upsert error has occurred.' + err.getStatusCode() + ': ' + err.getMessage());                    
                                            System.debug('Contact Upsert fields that affected this error: ' + err.getFields());
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }   
        } catch(Exception ex) {
            System.debug('====Error Msg====' + ex.getMessage() + '===Error Line Number====' + ex.getLineNumber());
        }
    }
}