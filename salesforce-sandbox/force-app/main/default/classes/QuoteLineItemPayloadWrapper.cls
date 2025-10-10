public class QuoteLineItemPayloadWrapper {

    public ValueWrapper OrderNbr;
    public ValueWrapper CustomerID;
    public ValueWrapper OrderType;
    public List<Detail> Details = new List<Detail>();

    public class ValueWrapper {
        public Object value;
        public ValueWrapper(Object v) {
            if(v == null){
                if(v instanceof String){
                    this.value = '';
                }
                if(v instanceof String){
                    this.value = '';
                }
            }
            this.value = v;
        }
    }

    public class Detail {
        public String id;
        public ValueWrapper note;
        public ValueWrapper ExpirationDate;
        public ValueWrapper OrderType;
        public ValueWrapper Amount;
        public ValueWrapper Branch;
        public ValueWrapper Commissionable;
        public ValueWrapper DiscountedUnitPrice;
        public ValueWrapper DiscountPercent;
        public ValueWrapper InventoryID;
        public ValueWrapper LineDescription;
        public ValueWrapper LineNbr;
        public ValueWrapper OrderQty;
        public ValueWrapper SalespersonID;
        public ValueWrapper UnitCost;
        public ValueWrapper UnitPrice;
        public ValueWrapper CustomerOrderNbr;
        public ValueWrapper SchedOrderDate;
        public ValueWrapper ShipToLocation;
        public ValueWrapper TaxZone;
        public ValueWrapper ManualPrice;
        public ValueWrapper SalesforceId;
    }
}