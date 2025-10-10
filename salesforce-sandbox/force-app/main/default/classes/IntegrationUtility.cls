/**
 * Test Class: AcumaticaIntegrationControllerTest
 */
public class IntegrationUtility {
    
    public static string getEndpoint(string type, string parameters) {
        Acumatica_Integration__c acumaticaSetting = Acumatica_Integration__c.getInstance();
        // string baseURL = 'https://carlsbadmfg-sandbox.acumatica.com';
        string baseURL = acumaticaSetting.Base_URL__c;
        if(String.isNotBlank(type) && type.equalsIgnoreCase('LOGIN')) {
            // return baseURL + '/entity/auth/login';
            return baseURL + acumaticaSetting.Login_End_Point__c;
        } else if(String.isNotBlank(type) && type.equalsIgnoreCase('LOGOUT')) {
            // return baseURL + '/entity/auth/logout';
            return baseURL + acumaticaSetting.Logout_End_Point__c;
        } else if(String.isNotBlank(type) && type.equalsIgnoreCase('CUSTOMER_CLASS')) {
            // return baseURL + '/entity/Default/20.200.001/CustomerClass';
            return baseURL + acumaticaSetting.Customer_Class_End_Point__c;
        } else if(String.isNotBlank(type) && type.equalsIgnoreCase('CUSTOMER')) {
            return baseURL + acumaticaSetting.Customer_End_Point_1__c + '?' + parameters + '&' + acumaticaSetting.Customer_End_Point_2__c;
            // return baseURL + '/entity/CBEndpoint/20.200.001/Customer?$filter=LastModifiedDateTime%20ge%20datetimeoffset\'2022-04-15\'%20and%20LastModifiedDateTime%20le%20datetimeoffset\'2022-04-29\'&$expand=BillingContact,BillingContact/Address,Contacts,Contacts/Contact,Contacts/Contact/Address,MainContact,MainContact/Address,PrimaryContact,PrimaryContact/Address,ShippingContact,ShippingContact/Address,Location';
        }
        return '';
    }
    
    public static string loginAcumatica() {
        Acumatica_Integration__c acumaticaSetting = Acumatica_Integration__c.getInstance();
        string strCookie = '';
        string strEndPoint = getEndpoint('LOGIN', '');
        if(String.isNotBlank(strEndPoint)) {
            HTTP http = new HTTP();
            HTTPRequest request = new HTTPRequest();
            request.setEndpoint(strEndPoint);
            string jsonBody = '{ "name":"' + acumaticaSetting.Username__c + '", "Password": "' + acumaticaSetting.Password__c + '", "company": "' + acumaticaSetting.Company__c + '"}';
            request.setBody(jsonBody);
            request.setMethod('POST');   
            request.setHeader('Content-Type', 'application/json');
            HTTPResponse response = new HttpResponse();
            response = http.send(request); 
            System.debug('====Response=====' + response);
            System.debug('====response.getBody()=====' + response.getBody());
            System.debug('====response.getStatusCode()=====' + response.getStatusCode());
            System.debug('====response.getHeaderKeys()=====' + response.getHeaderKeys());
            System.debug('====response.getHeader()=====' + response.getHeader('Set-Cookie'));
            if(response.getStatusCode() == 204) {
                strCookie = response.getHeader('Set-Cookie');
                return strCookie;
            }
        }
        return strCookie;
    }
    
    public static Boolean logoutAcumatica(string strCookie) {
        Boolean isLogout = false;
        string strEndPoint = getEndpoint('LOGOUT', '');
        System.debug('====strEndPoint Logout=====' + strEndPoint);
        if(String.isNotBlank(strEndPoint)) {
            HTTP http = new HTTP();
            HTTPRequest request = new HTTPRequest();
            request.setEndpoint(strEndPoint);
            request.setMethod('POST');   
            request.setHeader('Content-Type', 'application/json');
            request.setHeader('Content-Length', '0');
            request.setHeader('Cookie', strCookie);
            HTTPResponse response = new HttpResponse();
            //response = http.send(request); 
            //System.debug('====Response=====' + response);
            //System.debug('====response.getBody()=====' + response.getBody());
            //System.debug('====response.getStatusCode()=====' + response.getStatusCode());
            if(response.getStatusCode() == 204) {
                isLogout = true;
            }
        }
        return isLogout;
    }
    
    public static HTTPResponse getResponseFromAPI(string strRequestBody, string method, string type, string endpointParameters, string strHeaderCookie) {
        System.debug('====strHeaderCookie=====' + strHeaderCookie);
        HTTPResponse response = new HttpResponse();
        string strEndPoint = getEndpoint(type, endpointParameters);
        System.debug('====strEndPoint=====' + strEndPoint);
        if(String.isNotBlank(strHeaderCookie)) {
            HTTP http = new HTTP();
            HTTPRequest request = new HTTPRequest();
            request.setEndpoint(strEndPoint);
            request.setMethod(method);   
            request.setHeader('Content-Type', 'application/json');
            request.setHeader('Cookie', strHeaderCookie);
            // request.setHeader('Authorization', 'Bearer ' + strAccessToken);
            
            response = http.send(request); 
            System.debug('====Response=====' + response);
            System.debug('====response.getBody()=====' + response.getBody());
        }
        
        return response;
    }
    
    public class CustomerClassResponseWrapper {
		public string id;	//cf0e53df-f617-ec11-8197-0a24c226fc6a
		public Integer rowNumber;	//1
		public Note note;
		public ARAccount ARAccount;
		public ARSubaccount ARSubaccount;
		public AutoApplyPayments AutoApplyPayments;
		public CashDiscountAccount CashDiscountAccount;
		public CashDiscountSubaccount CashDiscountSubaccount;
		public ClassID ClassID;
		public COGSAccount COGSAccount;
		public COGSSubaccount COGSSubaccount;
		public Country Country;
		public CreatedDateTime CreatedDateTime;
		public CreditDaysPastDue CreditDaysPastDue;
		public CreditLimit CreditLimit;
		public CreditVerification CreditVerification;
		public CurrencyID CurrencyID;
		public CurrencyRateType CurrencyRateType;
		public DefaultLocationIDfromBranch DefaultLocationIDfromBranch;
// 		public DefaultRestrictionGroup DefaultRestrictionGroup;
		public Description Description;
		public DiscountAccount DiscountAccount;
		public DiscountSubaccount DiscountSubaccount;
		public EnableCurrencyOverride EnableCurrencyOverride;
		public EnableRateOverride EnableRateOverride;
		public EnableWriteOffs EnableWriteOffs;
		public EntityUsageType EntityUsageType;
		public FreightAccount FreightAccount;
		public FreightSubaccount FreightSubaccount;
		public GroupDocumentDiscountLimit GroupDocumentDiscountLimit;
		public LastModifiedDateTime LastModifiedDateTime;
		public MiscAccount MiscAccount;
		public MiscSubaccount MiscSubaccount;
		public MultiCurrencyStatements MultiCurrencyStatements;
		public OverLimitAmount OverLimitAmount;
		public PaymentMethod PaymentMethod;
		public PrepaymentAccount PrepaymentAccount;
		public PrepaymentSubaccount PrepaymentSubaccount;
		public PrintDunningLetters PrintDunningLetters;
		public PrintInvoices PrintInvoices;
		public PrintStatements PrintStatements;
		public RequireEntityUsageType RequireEntityUsageType;
		public RequireTaxZone RequireTaxZone;
		public SalesAccount SalesAccount;
		public SalespersonID SalespersonID;
		public SalesSubaccount SalesSubaccount;
		public SendDunningLettersbyEmail SendDunningLettersbyEmail;
		public SendInvoicesbyEmail SendInvoicesbyEmail;
		public SendStatementsByEmail SendStatementsByEmail;
		public ShippingRule ShippingRule;
		public ShippingTerms ShippingTerms;
		public ShipVia ShipVia;
		public StatementCycleID StatementCycleID;
		public StatementType StatementType;
// 		public TaxZoneID TaxZoneID;
		public Terms Terms;
		public UnrealizedGainAccount UnrealizedGainAccount;
		public UnrealizedGainSubaccount UnrealizedGainSubaccount;
		public UnrealizedLossAccount UnrealizedLossAccount;
		public UnrealizedLossSubaccount UnrealizedLossSubaccount;
		public WriteOffLimit WriteOffLimit;
		public Custom custom;
	}
	
	public class Note {
		public string value;	//
	}
	
	public class ARAccount {
		public string value;	//11000
	}
	
	public class ARSubaccount {
		public string value;	//00
	}
	
	public class AutoApplyPayments {
		public boolean value;
	}
	
	public class CashDiscountAccount {
		public string value;	//48000
	}
	
	public class CashDiscountSubaccount {
		public string value;	//00
	}
	
	public class ClassID {
		public string value;	//TRADE
	}
	
	public class COGSAccount {
	    public string value;
	}
	
	public class COGSSubaccount {
	    public string value;
	}
	
	public class Country {
		public string value;	//US
	}
	
	public class CreatedDateTime {
		public string value;	//2022-03-01T13:05:25.563+00:00
	}
	
	public class CreditDaysPastDue {
		public Integer value;	//0
	}
	
	public class CreditLimit {
		public Decimal value;	//0
	}
	
	public class CreditVerification {
		public string value;	//Days Past Due
	}
	
	public class CurrencyID {
	    public string value; // Added without Response
	}
	
	public class CurrencyRateType {
	    public string value;    // Added without Response
	}
	
	public class DefaultLocationIDfromBranch {
		public boolean value;
	}
	
// 	public class DefaultRestrictionGroup {
// 	   // public string value;    // Added without Response
// 	}
	
	public class Description {
		public string value;	//Trade Customer class
	}
	
	public class DiscountAccount {
		public string value;	//48000
	}
	
	public class DiscountSubaccount {
		public string value;	//00
	}
	
	public class EnableCurrencyOverride {
		public boolean value;
	}
	
	public class EnableRateOverride {
		public boolean value;
	}
	
	public class EnableWriteOffs {
		public boolean value;
	}
	
	public class EntityUsageType {
		public string value;	//Default
	}
	
	public class FreightAccount {
		public string value;	//51300
	}
	
	public class FreightSubaccount {
		public string value;	//00
	}
	
	public class GroupDocumentDiscountLimit {
		public Decimal value;	//50
	}
	
	public class LastModifiedDateTime {
		public string value;	//2022-03-01T13:05:25.563+00:00
	}
	
	public class MiscAccount {
	    public string value;    // Added without Response
	}
	
	public class MiscSubaccount {
	    public string value;    // Added without Response
	}
	
	public class MultiCurrencyStatements {
		public boolean value;
	}
	
	public class OverLimitAmount {
		public Decimal value;	//0
	}
	
	public class PaymentMethod {
		public string value;	//ECHECK
	}
	
	public class PrepaymentAccount {
		public string value;	//21700
	}
	
	public class PrepaymentSubaccount {
		public string value;	//00
	}
	
	public class PrintDunningLetters {
		public boolean value;
	}
	
	public class PrintInvoices {
		public boolean value;
	}
	
	public class PrintStatements {
		public boolean value;
	}
	
	public class RequireEntityUsageType {
		public boolean value;
	}
	
	public class RequireTaxZone {
		public boolean value;
	}
	
	public class SalesAccount {
		public string value;	//40000
	}
	
	public class SalespersonID {
		public string value;	//TSALESPER
	}
	
	public class SalesSubaccount {
		public string value;	//00
	}
	
	public class SendDunningLettersbyEmail {
		public boolean value;
	}
	
	public class SendInvoicesbyEmail {
		public boolean value;
	}
	
	public class SendStatementsByEmail {
		public boolean value;
	}
	
	public class ShippingRule {
		public string value;	//Back Order Allowed
	}
	
	public class ShippingTerms {
	    public string value;
	}
	
	public class ShipVia {
	    public string value;
	}
	
	public class StatementCycleID {
		public string value;	//EOM
	}
	
	public class StatementType {
		public string value;	//Open Item
	}
	
	public class TaxZoneID {
	}
	
	public class Terms {
		public string value;	//PREPAY
	}
	
	public class UnrealizedGainAccount {
	    public string value;    // Added without Response
	}
	
	public class UnrealizedGainSubaccount {
	    public string value;    // Added without Response
	}
	
	public class UnrealizedLossAccount {
	    public string value;    // Added without Response
	}
	
	public class UnrealizedLossSubaccount {
	    public string value;    // Added without Response
	}
	
	public class WriteOffLimit {
		public Decimal value;	//5
	}
	
	public class Custom {
	}
	
	// Customer Wrapper
    public class CustomerResponseWrapper {
		public string id;	//4ff5a97f-8143-ec11-819c-0a24c226fc6a
		public Integer rowNumber;	//1
		public Note note;
		public AccountRef AccountRef;
		public AutoApplyPayments AutoApplyPayments;
		public BillingAddressOverride BillingAddressOverride;
		public BillingContact BillingContact;
		public BillingContactOverride BillingContactOverride;
		public Contacts[] Contacts;
		public CreatedDateTime CreatedDateTime;
		public CurrencyID CurrencyID;
		public CurrencyRateType CurrencyRateType;
		public CustomerClass CustomerClass;
		public CustomerID CustomerID;
		public CustomerName CustomerName;
		public EnableCurrencyOverride EnableCurrencyOverride;
		public EnableRateOverride EnableRateOverride;
		public EnableWriteOffs EnableWriteOffs;
		public FOBPoint FOBPoint;
		public LastModifiedDateTime LastModifiedDateTime;
		public LeadTimedays LeadTimedays;
		public Location[] Location;
		public LocationName LocationName;
		public MainContact MainContact;
		public MultiCurrencyStatements MultiCurrencyStatements;
		public OrderPriority OrderPriority;
		public ParentRecord ParentRecord;
		public PriceClassID PriceClassID;
		public PrimaryContact PrimaryContact;
		public PrintDunningLetters PrintDunningLetters;
		public PrintInvoices PrintInvoices;
		public PrintStatements PrintStatements;
		public ResidentialDelivery ResidentialDelivery;
		public SaturdayDelivery SaturdayDelivery;
		public SendDunningLettersbyEmail SendDunningLettersbyEmail;
		public SendInvoicesbyEmail SendInvoicesbyEmail;
		public SendStatementsbyEmail SendStatementsbyEmail;
		public ShippingAddressOverride ShippingAddressOverride;
		public ShippingBranch ShippingBranch;
		public ShippingContact ShippingContact;
		public ShippingContactOverride ShippingContactOverride;
		public ShippingRule ShippingRule;
		public ShippingTerms ShippingTerms;
		public ShippingZoneID ShippingZoneID;
		public ShipVia ShipVia;
		public StatementCycleID StatementCycleID;
		public StatementType StatementType;
		public Status Status;
		public TaxRegistrationID TaxRegistrationID;
		public TaxZone TaxZone;
		public Terms Terms;
		public WarehouseID WarehouseID;
		public WriteOffLimit WriteOffLimit;
		public custom custom;
	}
	
// 	public class note {
// 	}

	public class AccountRef {
		public string value;	//11 - CMCComSandbox
	}
	
// 	public class AutoApplyPayments {
// 		public boolean value;
// 	}

	public class BillingAddressOverride {
		public boolean value;
	}
	
	public class BillingContact {
		public string id;	//c142edfe-3ad4-4984-9910-11451f748085
		public Integer rowNumber;	//1
		public note note;
		public Address Address;
		public AddressValidated AddressValidated;
		public Attention Attention;
		public ContactID ContactID;
		public DisplayName DisplayName;
		public Email Email;
		public Fax Fax;
		public FirstName FirstName;
		public JobTitle JobTitle;
		public LastName LastName;
		public MiddleName MiddleName;
		public Phone1 Phone1;
		public Phone1Type Phone1Type;
		public Phone2 Phone2;
		public Phone2Type Phone2Type;
		public Title Title;
		public WebSite WebSite;
		public custom custom;
	}
	
	public class Address {
		public string id;	//471fcb7c-b2be-4a9c-82f8-2a51890459cd
		public Integer rowNumber;	//1
		public note note;
		public AddressLine1 AddressLine1;
		public AddressLine2 AddressLine2;
		public City City;
		public Country Country;
		public PostalCode PostalCode;
		public State State;
		public custom custom;
	}
	
	public class AddressLine1 {
		public string value;	//200 S wacker Dr2
	}
	
	public class AddressLine2 {
		public string value;	//
	}
	
	public class City {
		public string value;	//Chicago
	}
	
// 	public class Country {
// 		public string value;	//US
// 	}

	public class PostalCode {
		public string value;	//60606
	}
	
	public class State {
		public string value;	//IL
	}
	
// 	public class custom {
// 	}

	public class AddressValidated {
		public boolean value;
	}
	
	public class Attention {
		public string value;	//Vivek M Test
	}
	
	public class ContactID {
		public Integer value;	//614
	}
	
	public class DisplayName {
		public string value;	//Kensium
	}
	
	public class Email {
		public string value;	//vivekm@ken.com
	}
	
	public class Fax {
	    public string value;
	}
	
	public class FirstName {
		public string value;	//Vivek
	}
	
	public class JobTitle {
	    public string value;
	}
	
	public class LastName {
		public string value;	//M Test
	}
	
	public class MiddleName {
	    public string value;
	}
	
	public class Phone1 {
		public string value;	//
	}
	
	public class Phone1Type {
		public string value;	//Business 1
	}
	
	public class Phone2 {
		public string value;	//
	}
	
	public class Phone2Type {
		public string value;	//Business 2
	}
	
	public class Title {
	    public string value;
	}
	
	public class WebSite {
	    public string value;
	}
	
	public class BillingContactOverride {
		public boolean value;
	}
	
	public class Contacts {
		public string id;	//57f5a97f-8143-ec11-819c-0a24c226fc6a
		public Integer rowNumber;	//1
		public note note;
		public Contact Contact;
		public ContactID ContactID;
		public custom custom;
	}
	
	public class Contact {
		public string id;	//e30c1d2f-17f3-4876-a284-8f7e94234844
		public Integer rowNumber;	//1
		public note note;
		public Address Address;
		public AddressValidated AddressValidated;
		public ContactID ContactID;
		public DisplayName DisplayName;
		public Email Email;
		public Fax Fax;
		public FirstName FirstName;
		public JobTitle JobTitle;
		public LastName LastName;
		public MiddleName MiddleName;
		public Phone1 Phone1;
		public Phone1Type Phone1Type;
		public Phone2 Phone2;
		public Phone2Type Phone2Type;
		public Title Title;
		public WebSite WebSite;
		public custom custom;
	}
	
// 	public class CreatedDateTime {
// 		public string value;	//2021-11-12T06:26:52.017+00:00
// 	}

// 	public class CurrencyID {
// 		public string value;	//USD
// 	}

// 	public class CurrencyRateType {
// 	}
	
	public class CustomerClass {
		public string value;	//DEFAULT
	}
	
	public class CustomerID {
		public string value;	//000002
	}
	
	public class CustomerName {
		public string value;	//Kensium
	}
	
// 	public class EnableCurrencyOverride {
// 		public boolean value;
// 	}

// 	public class EnableRateOverride {
// 		public boolean value;
// 	}

// 	public class EnableWriteOffs {
// 		public boolean value;
// 	}

	public class FOBPoint {
	    public string value;
	}
	
// 	public class LastModifiedDateTime {
// 		public string value;	//2022-02-07T16:56:37.343+00:00
// 	}

	public class LeadTimedays {
	    public Integer value;
	}
	
	public class Location {
		public string id;	//50f5a97f-8143-ec11-819c-0a24c226fc6a
		public Integer rowNumber;	//1
		public note note;
		public Active Active;
		public ARAccount ARAccount;
		public ARSub ARSub;
		public BAccountID BAccountID;
		public BranchName BranchName;
		public Calendar Calendar;
		public City City;
		public Country Country;
		public CountryName CountryName;
		public CreatedBy CreatedBy;
		public CreatedDateTime CreatedDateTime;
		public DefaultClass Default_X;
		public DefaultBranch DefaultBranch;
		public DiscountAccount DiscountAccount;
		public DiscountSub DiscountSub;
		public EntityUsageType EntityUsageType;
		public FOBPoint FOBPoint;
		public FreightAccount FreightAccount;
		public FreightSub FreightSub;
		public Insurance Insurance;
		public LastModifiedBy LastModifiedBy;
		public LastModifiedDateTime LastModifiedDateTime;
		public LeadTimeDays LeadTimeDays;
		public LocationID LocationID;
		public LocationName LocationName;
		public OrderPriority OrderPriority;
		public PostalCode PostalCode;
		public PriceClass PriceClass;
		public ResidentialDelivery ResidentialDelivery;
		public SalesAccount SalesAccount;
		public SalesSub SalesSub;
		public SaturdayDelivery SaturdayDelivery;
		public ShippingRule ShippingRule;
		public ShippingTerms ShippingTerms;
		public ShippingZone ShippingZone;
		public ShipVia ShipVia;
		public State State;
		public StateName StateName;
		public TaxExemptionNumber TaxExemptionNumber;
		public TaxRegistrationID TaxRegistrationID;
		public TaxZone TaxZone;
		public Warehouse Warehouse;
		public custom custom;
	}
	
	public class Active {
		public boolean value;
	}
	
// 	public class ARAccount {
// 		public string value;	//11000
// 	}

	public class ARSub {
		public string value;	//00
	}
	
	public class BAccountID {
		public Integer value;	//562
	}
	
	public class BranchName {
		public string value;	//Wholesale
	}
	
	public class Calendar {
	}
	
	public class CountryName {
		public string value;	//United States of America
	}
	
	public class CreatedBy {
		public string value;	//admin admin
	}
	
	public class DefaultClass {
	    public string value;
	}
	
	public class DefaultBranch {
	    public string value;
	}
	
// 	public class DiscountAccount {
// 		public string value;	//48000
// 	}

	public class DiscountSub {
		public string value;	//00
	}
	
// 	public class EntityUsageType {
// 		public string value;	//Default
// 	}

// 	public class FreightAccount {
// 		public string value;	//51300
// 	}

	public class FreightSub {
		public string value;	//00
	}
	
	public class Insurance {
		public boolean value;
	}
	
	public class LastModifiedBy {
		public string value;	//saikumarc
	}
	
// 	public class LeadTimeDays {
// 	}

	public class LocationID {
		public string value;	//MAIN
	}
	
	public class LocationName {
		public string value;	//Kensium
	}
	
	public class OrderPriority {
		public Integer value;	//0
	}
	
	public class PriceClass {
	}
	
	public class ResidentialDelivery {
		public boolean value;
	}
	
// 	public class SalesAccount {
// 		public string value;	//40000
// 	}

	public class SalesSub {
		public string value;	//00
	}
	
	public class SaturdayDelivery {
		public boolean value;
	}
	
// 	public class ShippingRule {
// 		public string value;	//Back Order Allowed
// 	}

// 	public class ShippingTerms {
// 	    public string value;
// 	}

	public class ShippingZone {
	    public string value;
	}
	
// 	public class ShipVia {
// 		public string value;	//FREIGHT
// 	}

	public class StateName {
		public string value;	//ILLINOIS
	}
	
	public class TaxExemptionNumber {
	    public string value;
	}
	
	public class TaxRegistrationID {
	    public string value;
	}
	
	public class TaxZone {
	    public string value;
	}
	
	public class Warehouse {
	    public string value;
	}
	
	public class MainContact {
		public string id;	//20298c04-6416-4077-8c1f-d78c0056a285
		public Integer rowNumber;	//1
		public note note;
		public Address Address;
		public AddressValidated AddressValidated;
		public Attention Attention;
		public CompanyName CompanyName;
		public ContactID ContactID;
		public DisplayName DisplayName;
		public Email Email;
		public Fax Fax;
		public FirstName FirstName;
		public JobTitle JobTitle;
		public LastName LastName;
		public MiddleName MiddleName;
		public Phone1 Phone1;
		public Phone1Type Phone1Type;
		public Phone2 Phone2;
		public Phone2Type Phone2Type;
		public Title Title;
		public WebSite WebSite;
		public custom custom;
	}
	
	public class CompanyName {
		public string value;	//Kensium
	}
	
	public class ParentRecord {
		public string value;	//1000001
	}
	
	public class PriceClassID {
	    public string value;
	}
	
	public class PrimaryContact {
		public string id;	//3f18e13a-b74f-459a-a6ea-e66ad123b14d
		public Integer rowNumber;	//1
		public note note;
		public Active Active;
		public Address Address;
		public BusinessAccount BusinessAccount;
		public CompanyName CompanyName;
		public ContactClass ContactClass;
		public ContactID ContactID;
		public ContactMethod ContactMethod;
		public DateOfBirth DateOfBirth;
		public DisplayName DisplayName;
		public DoNotCall DoNotCall;
		public DoNotEmail DoNotEmail;
		public DoNotFax DoNotFax;
		public DoNotMail DoNotMail;
		public Duplicate Duplicate;
		public DuplicateFound DuplicateFound;
		public Email Email;
		public Fax Fax;
		public FaxType FaxType;
		public FirstName FirstName;
		public Gender Gender;
		public Image Image;
		public JobTitle JobTitle;
		public LanguageOrLocale LanguageOrLocale;
		public LastModifiedDateTime LastModifiedDateTime;
		public LastName LastName;
		public MaritalStatus MaritalStatus;
		public MiddleName MiddleName;
		public NoMarketing NoMarketing;
		public NoMassMail NoMassMail;
		public NoteID NoteID;
		public OverrideAccountAddress OverrideAccountAddress;
		public Owner Owner;
		public OwnerEmployeeName OwnerEmployeeName;
		public ParentAccount ParentAccount;
		public Phone1 Phone1;
		public Phone1Type Phone1Type;
		public Phone2 Phone2;
		public Phone2Type Phone2Type;
		public Phone3 Phone3;
		public Phone3Type Phone3Type;
		public Reason Reason;
		public Source Source;
		public SourceCampaign SourceCampaign;
		public SpouseOrPartnerName SpouseOrPartnerName;
		public Status Status;
		public Title Title;
		public Type Type;
		public WebSite WebSite;
		public Workgroup Workgroup;
		public WorkgroupDescription WorkgroupDescription;
		public custom custom;
	}
	
	public class BusinessAccount {
	    public string value;
	}
	
	public class ContactClass {
	    public string value;
	}
	
	public class ContactMethod {
		public string value;	//Any
	}
	
	public class DateOfBirth {
	    public string value;
	}
	
	public class DoNotCall {
		public boolean value;
	}
	
	public class DoNotEmail {
		public boolean value;
	}
	
	public class DoNotFax {
		public boolean value;
	}
	
	public class DoNotMail {
		public boolean value;
	}
	
	public class Duplicate {
		public string value;	//Not Validated
	}
	
	public class DuplicateFound {
		public boolean value;
	}
	
	public class FaxType {
		public string value;	//Fax
	}
	
	public class Gender {
	    public string value;
	}
	
	public class Image {
	    public string value;
	}
	
	public class LanguageOrLocale {
	    public string value;
	}
	
	public class MaritalStatus {
	    public string value;
	}
	
	public class NoMarketing {
		public boolean value;
	}
	
	public class NoMassMail {
		public boolean value;
	}
	
	public class NoteID {
		public string value;	//57f5a97f-8143-ec11-819c-0a24c226fc6a
	}
	
	public class OverrideAccountAddress {
	    public Boolean value;
	}
	
	public class Owner {
	    public string value;
	}
	
	public class OwnerEmployeeName {
	    public string value;
	}
	
	public class ParentAccount {
	    public string value;
	}
	
	public class Phone3 {
	    public string value;
	}
	
	public class Phone3Type {
		public string value;	//Home
	}
	
	public class Reason {
	    public string value;
	}
	
	public class Source {
	    public string value;
	}
	
	public class SourceCampaign {
	    public string value;
	}
	
	public class SpouseOrPartnerName {
	    public string value;
	}
	
	public class Status {
		public string value;	//Inactive
	}
	
	public class Type {
		public string value;	//Contact
	}
	
	public class Workgroup {
	    public string value;
	}
	
	public class WorkgroupDescription {
	    public string value;
	}
	
	public class ShippingAddressOverride {
	    public boolean value;
	}
	
	public class ShippingBranch {
		public string value;	//WHOLESALE
	}
	
	public class ShippingContact {
		public string id;	//c99e2d55-7416-4434-bca9-511c8609ec7d
		public Integer rowNumber;	//1
		public note note;
		public Address Address;
		public AddressValidated AddressValidated;
		public Attention Attention;
		public ContactID ContactID;
		public DisplayName DisplayName;
		public Email Email;
		public Fax Fax;
		public FirstName FirstName;
		public JobTitle JobTitle;
		public LastName LastName;
		public MiddleName MiddleName;
		public Phone1 Phone1;
		public Phone1Type Phone1Type;
		public Phone2 Phone2;
		public Phone2Type Phone2Type;
		public Title Title;
		public WebSite WebSite;
		public custom custom;
	}
	
	public class ShippingContactOverride {
	    public boolean value;
	}
	
	public class ShippingZoneID {
	    public string value;
	}

	public class WarehouseID {
	    public string value;
	}
}