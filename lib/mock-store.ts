// In-memory store for mock data during development
import { mockLeads, mockAccounts, mockOpportunities, mockContacts, mockProducts } from './mock-data'

// Initialize with base mock data
let leadsData = [...mockLeads]
let accountsData = [...mockAccounts]
let opportunitiesData = [...mockOpportunities]
let contactsData = [...mockContacts]
let productsData = [...mockProducts]

export const mockStore = {
  leads: {
    getAll: () => leadsData,
    getById: (id: string) => leadsData.find(lead => lead.id === id),
    add: (lead: any) => {
      leadsData.push(lead)
      return lead
    },
    update: (id: string, updates: any) => {
      const index = leadsData.findIndex(lead => lead.id === id)
      if (index !== -1) {
        leadsData[index] = { ...leadsData[index], ...updates, updatedAt: new Date().toISOString() }
        return leadsData[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = leadsData.findIndex(lead => lead.id === id)
      if (index !== -1) {
        const deleted = leadsData[index]
        leadsData.splice(index, 1)
        return deleted
      }
      return null
    }
  },
  accounts: {
    getAll: () => accountsData,
    getById: (id: string) => accountsData.find(account => account.id === id),
    add: (account: any) => {
      accountsData.push(account)
      return account
    },
    update: (id: string, updates: any) => {
      const index = accountsData.findIndex(account => account.id === id)
      if (index !== -1) {
        accountsData[index] = { ...accountsData[index], ...updates, updatedAt: new Date().toISOString() }
        return accountsData[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = accountsData.findIndex(account => account.id === id)
      if (index !== -1) {
        const deleted = accountsData[index]
        accountsData.splice(index, 1)
        return deleted
      }
      return null
    }
  },
  opportunities: {
    getAll: () => opportunitiesData,
    getById: (id: string) => opportunitiesData.find(opportunity => opportunity.id === id),
    add: (opportunity: any) => {
      opportunitiesData.push(opportunity)
      return opportunity
    },
    update: (id: string, updates: any) => {
      const index = opportunitiesData.findIndex(opportunity => opportunity.id === id)
      if (index !== -1) {
        opportunitiesData[index] = { ...opportunitiesData[index], ...updates, updatedAt: new Date().toISOString() }
        return opportunitiesData[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = opportunitiesData.findIndex(opportunity => opportunity.id === id)
      if (index !== -1) {
        const deleted = opportunitiesData[index]
        opportunitiesData.splice(index, 1)
        return deleted
      }
      return null
    }
  },
  contacts: {
    getAll: () => contactsData,
    getById: (id: string) => contactsData.find(contact => contact.id === id),
    add: (contact: any) => {
      contactsData.push(contact)
      return contact
    },
    update: (id: string, updates: any) => {
      const index = contactsData.findIndex(contact => contact.id === id)
      if (index !== -1) {
        contactsData[index] = { ...contactsData[index], ...updates, updatedAt: new Date().toISOString() }
        return contactsData[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = contactsData.findIndex(contact => contact.id === id)
      if (index !== -1) {
        const deleted = contactsData[index]
        contactsData.splice(index, 1)
        return deleted
      }
      return null
    }
  },
  products: {
    getAll: () => productsData,
    getById: (id: string) => productsData.find(product => product.id === id),
    add: (product: any) => {
      productsData.push(product)
      return product
    },
    update: (id: string, updates: any) => {
      const index = productsData.findIndex(product => product.id === id)
      if (index !== -1) {
        productsData[index] = { ...productsData[index], ...updates, updatedAt: new Date().toISOString() }
        return productsData[index]
      }
      return null
    },
    delete: (id: string) => {
      const index = productsData.findIndex(product => product.id === id)
      if (index !== -1) {
        const deleted = productsData[index]
        productsData.splice(index, 1)
        return deleted
      }
      return null
    }
  }
}
