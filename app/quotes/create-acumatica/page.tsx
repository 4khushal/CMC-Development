import AcumaticaQuoteCreator from '@/components/acumatica-quote-creator'

export default function CreateAcumaticaQuotePage() {
  return (
    <div className="container mx-auto py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create Quote with Acumatica Inventory</h1>
        <p className="text-gray-600 mt-2">
          Create quotes directly in Acumatica using real inventory items from your system.
        </p>
      </div>
      
      <AcumaticaQuoteCreator />
    </div>
  )
}
