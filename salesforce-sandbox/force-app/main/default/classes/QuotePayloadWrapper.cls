public class QuotePayloadWrapper {
    
    public ValueWrapper CustomerID;
    public ValueWrapper OrderNbr;
    public ValueWrapper OrderTotal;
    public ValueWrapper CustomerOrder;
    public ValueWrapper ExternalRef;
    public ValueWrapper AccQuoteDate;
    public ValueWrapper Description;
    public ValueWrapper OrderType;

    public ValueWrapper BillToAddressOverride;
    public AddressWrapper BillToAddress;

    public ValueWrapper ShipToAddressOverride;
    public AddressWrapper ShipToAddress;

    public ValueWrapper BillToContactOverride;
    public ContactWrapper BillToContact;

    public ValueWrapper ShipToContactOverride;
    public ContactWrapper ShipToContact;

    public ValueWrapper RequestedOn;
    public ValueWrapper ShipVia;
    public ValueWrapper Status;

    public ShippingSettingsWrapper ShippingSettings;
    public FinancialSettingsWrapper FinancialSettings;

    public CustomWrapper custom;

    public ValueWrapper HoldReason;
    public ValueWrapper LeadTime;
    public ValueWrapper UsrCCSubTotal;
    public ValueWrapper CuryPremiumFreightAmt;
    public ValueWrapper UsrCCRequestedTransferDate;

    public class ValueWrapper {
        public Object value;
        public ValueWrapper(Object v) {
            this.value = v;
        }
    }

    public class AddressWrapper {
        public ValueWrapper AddressLine1;
        public ValueWrapper AddressLine2;
        public ValueWrapper City;
        public ValueWrapper Country;
        public ValueWrapper PostalCode;
        public ValueWrapper State;
        public ValueWrapper Validated;
    }

    public class ContactWrapper {
        public ValueWrapper BusinessName;
        public ValueWrapper Attention;
        public ValueWrapper Email;
        public ValueWrapper Phone1;
    }

    public class ShippingSettingsWrapper {
        public ValueWrapper ShipVia;
    }

    public class FinancialSettingsWrapper {
        public ValueWrapper Branch;
        public ValueWrapper Terms;
    }

    public class CustomWrapper {
        public DocumentWrapper Document;
    }

    public class DocumentWrapper {
        public ValueWrapper AttributeHANDEMAIL;
        public ValueWrapper AttributeCCINFO;
        public ValueWrapper AttributePAYMENTEMA;
        public ValueWrapper AttributeRSMCONFIRM;
        public ValueWrapper AttributeEMAILDFA;
        public ValueWrapper AttributeCLOSEDATE;
        public ValueWrapper AttributeDFASENT;
        public ValueWrapper AttributeDRAWRQDATE;
        public ValueWrapper AttributePONUMBER;
    }
}