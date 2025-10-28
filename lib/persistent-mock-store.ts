// Persistent mock store that saves data to a JSON file
import { mockLeads, mockAccounts, mockOpportunities, mockContacts, mockProducts } from './mock-data'
import fs from 'fs'
import path from 'path'

const DATA_FILE = path.join(process.cwd(), 'mock-data.json')

// Initialize data from file or use default mock data
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
      return {
        leads: data.leads || [...mockLeads],
        accounts: data.accounts || [...mockAccounts],
        opportunities: data.opportunities || [...mockOpportunities],
        contacts: data.contacts || [...mockContacts],
        products: data.products || [...mockProducts],
        quotes: data.quotes || []
      }
    }
  } catch (error) {
    console.error('Error loading mock data:', error)
  }
  
  return {
    leads: [...mockLeads],
    accounts: [...mockAccounts],
    opportunities: [...mockOpportunities],
    contacts: [...mockContacts],
    products: [...mockProducts],
    quotes: []
  }
}

// Save data to file
function saveData(data: any) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2))
  } catch (error) {
    console.error('Error saving mock data:', error)
  }
}

// Load initial data
let data = loadData()

export const persistentMockStore = {
  leads: {
    getAll: () => data.leads,
    getById: (id: string) => data.leads.find((lead: any) => lead.id === id),
    add: (lead: any) => {
      data.leads.push(lead)
      saveData(data)
      return lead
    },
    update: (id: string, updates: any) => {
      const index = data.leads.findIndex((lead: any) => lead.id === id)
      if (index !== -1) {
        data.leads[index] = { ...data.leads[index], ...updates, updatedAt: new Date().toISOString() }
        saveData(data)
        return data.leads[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = data.leads.findIndex((lead: any) => lead.id === id)
      if (index !== -1) {
        const deleted = data.leads[index]
        data.leads.splice(index, 1)
        saveData(data)
        return deleted
      }
      return null
    }
  },
  accounts: {
    getAll: () => data.accounts,
    getById: (id: string) => data.accounts.find((account: any) => account.id === id),
    add: (account: any) => {
      data.accounts.push(account)
      saveData(data)
      return account
    },
    update: (id: string, updates: any) => {
      const index = data.accounts.findIndex((account: any) => account.id === id)
      if (index !== -1) {
        data.accounts[index] = { ...data.accounts[index], ...updates, updatedAt: new Date().toISOString() }
        saveData(data)
        return data.accounts[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = data.accounts.findIndex((account: any) => account.id === id)
      if (index !== -1) {
        const deleted = data.accounts[index]
        data.accounts.splice(index, 1)
        saveData(data)
        return deleted
      }
      return null
    }
  },
  opportunities: {
    getAll: () => data.opportunities,
    getById: (id: string) => data.opportunities.find((opportunity: any) => opportunity.id === id),
    add: (opportunity: any) => {
      data.opportunities.push(opportunity)
      saveData(data)
      return opportunity
    },
    update: (id: string, updates: any) => {
      const index = data.opportunities.findIndex((opportunity: any) => opportunity.id === id)
      if (index !== -1) {
        data.opportunities[index] = { ...data.opportunities[index], ...updates, updatedAt: new Date().toISOString() }
        saveData(data)
        return data.opportunities[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = data.opportunities.findIndex((opportunity: any) => opportunity.id === id)
      if (index !== -1) {
        const deleted = data.opportunities[index]
        data.opportunities.splice(index, 1)
        saveData(data)
        return deleted
      }
      return null
    }
  },
  contacts: {
    getAll: () => data.contacts,
    getById: (id: string) => data.contacts.find((contact: any) => contact.id === id),
    add: (contact: any) => {
      data.contacts.push(contact)
      saveData(data)
      return contact
    },
    update: (id: string, updates: any) => {
      const index = data.contacts.findIndex((contact: any) => contact.id === id)
      if (index !== -1) {
        data.contacts[index] = { ...data.contacts[index], ...updates, updatedAt: new Date().toISOString() }
        saveData(data)
        return data.contacts[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = data.contacts.findIndex((contact: any) => contact.id === id)
      if (index !== -1) {
        const deleted = data.contacts[index]
        data.contacts.splice(index, 1)
        saveData(data)
        return deleted
      }
      return null
    }
  },
  products: {
    getAll: () => data.products,
    getById: (id: string) => data.products.find((product: any) => product.id === id),
    add: (product: any) => {
      data.products.push(product)
      saveData(data)
      return product
    },
    update: (id: string, updates: any) => {
      const index = data.products.findIndex((product: any) => product.id === id)
      if (index !== -1) {
        data.products[index] = { ...data.products[index], ...updates, updatedAt: new Date().toISOString() }
        saveData(data)
        return data.products[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = data.products.findIndex((product: any) => product.id === id)
      if (index !== -1) {
        const deleted = data.products[index]
        data.products.splice(index, 1)
        saveData(data)
        return deleted
      }
      return null
    }
  },
  quotes: {
    getAll: () => data.quotes,
    getById: (id: string) => data.quotes.find((quote: any) => quote.id === id),
    add: (quote: any) => {
      data.quotes.push(quote)
      saveData(data)
      return quote
    },
    update: (id: string, updates: any) => {
      const index = data.quotes.findIndex((quote: any) => quote.id === id)
      if (index !== -1) {
        data.quotes[index] = { ...data.quotes[index], ...updates }
        saveData(data)
        return data.quotes[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = data.quotes.findIndex((quote: any) => quote.id === id)
      if (index !== -1) {
        const deleted = data.quotes[index]
        data.quotes.splice(index, 1)
        saveData(data)
        return deleted
      }
      return null
    }
  }
}
