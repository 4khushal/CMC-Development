'use client'

import { useState, useEffect } from 'react'

export default function DebugPage() {
  const [mounted, setMounted] = useState(false)
  const [count, setCount] = useState(0)

  useEffect(() => {
    console.log('Debug page useEffect running')
    setMounted(true)
    setCount(1)
  }, [])

  console.log('Debug page rendering, mounted:', mounted, 'count:', count)

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Page</h1>
      <p>Mounted: {mounted ? 'Yes' : 'No'}</p>
      <p>Count: {count}</p>
      <button 
        onClick={() => setCount(count + 1)}
        className="bg-blue-500 text-white px-4 py-2 rounded mt-4"
      >
        Increment
      </button>
    </div>
  )
}









