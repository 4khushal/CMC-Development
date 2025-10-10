public with sharing class LeadZipAssignmentHelper {
    private static Set<String> zipSet;
    @TestVisible private static Set<String> testZipSet;
    @TestVisible private static Id testTroyUserId;
	
    //method used in trigger
    public static void processLeads(List<Lead> leads) {
        if (leads == null || leads.isEmpty()) return;

        Set<String> zips = getZipSet();
        Id troyId = getTroyUserId();

        System.debug('troy User Id: ' + troyId + ', zip count in Metadata: ' + zips.size());

        for (Lead l : leads) {
            String normalized = normalizePostal(l.PostalCode);
            Boolean isTroy = (normalized != null && zips.contains(normalized));

            System.debug('LeadId=' + l.Id + ', Postal=' + l.PostalCode + ', Normalized=' + normalized +', AssignedToTroy=' + isTroy);
            l.Troy_Eligible__c = isTroy;
        }
    }
	// return normalized set of zips (first 5 digits, leading zeros preserved)
    private static Set<String> getZipSet() {
        if (testZipSet != null) return testZipSet;
        if (zipSet != null) return zipSet;

        Set<String> result = new Set<String>();
        for (Zip_Assignment__mdt m : [SELECT Zip_Code__c FROM Zip_Assignment__mdt]) {
            if (m.Zip_Code__c != null) result.add(m.Zip_Code__c.trim());
        }
        zipSet = result;
        return zipSet;
    }
    // Get Troy user id from metadata (fallback to null)
    private static Id getTroyUserId() {
        if (testTroyUserId != null) return testTroyUserId;

        Lead_Owner_Config__mdt[] cfg = 
            [SELECT Troy_User_Id__c FROM Lead_Owner_Config__mdt LIMIT 1];

        return (!cfg.isEmpty() && cfg[0].Troy_User_Id__c != null) 
            ? (Id)cfg[0].Troy_User_Id__c 
            : null;
    }
    //remove non-digits, return first 5 digits (if >=5)
    @TestVisible private static String normalizePostal(String postal) {
        if (postal == null) return null;
        String digits = postal.replaceAll('[^0-9]', '');
        return (digits.length() >= 5) ? digits.substring(0,5) 
             : (digits.length() > 0) ? digits 
             : null;
    }
}