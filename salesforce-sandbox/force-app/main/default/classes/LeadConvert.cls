global class LeadConvert implements Database.Batchable <sObject> { 
   
    
    global Database.QueryLocator start(Database.BatchableContext BC) {  
        String query = 'SELECT Id, Name FROM Lead where  isConverted = False LIMIT 500';
        return Database.getQueryLocator(query);
    }
    
    
    global void execute(Database.BatchableContext BC, List <Lead> ldList) {
        String convertedLabel = [SELECT Id, 
        MasterLabel FROM LeadStatus WHERE IsConverted=true LIMIT 1].MasterLabel;
        List<Database.LeadConvert> listOfLeadToConvert = new List<Database.LeadConvert>();
        for(Lead leadRecord:ldList){
            Database.LeadConvert leadConvert = new Database.LeadConvert();
            leadConvert.setLeadId(leadRecord.Id);
            leadConvert.setConvertedStatus(convertedLabel);
         	listOfLeadToConvert.add(leadConvert);    
      }
   
        if(!listOfLeadToConvert.isEmpty()) {
            system.debug(Database.convertLead(listOfLeadToConvert));
        }
    }   
       
    global void finish(Database.BatchableContext BC) {
           system.debug('Batch Running');
    }
}