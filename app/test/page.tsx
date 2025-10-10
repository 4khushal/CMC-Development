'use client'

import { useState, useEffect } from 'react'

export default function TestPage() {
  const [count, setCount] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    console.log('Test page mounted')
    setMounted(true)
    setCount(1)
  }, [])

  if (!mounted) {
    return <div>Loading...</div>
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Test Page</h1>
      <p>Count: {count}</p>
      <p>Mounted: {mounted ? 'Yes' : 'No'}</p>
      <button 
        onClick={() => setCount(count + 1)}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Increment
      </button>
    </div>
  )
}









