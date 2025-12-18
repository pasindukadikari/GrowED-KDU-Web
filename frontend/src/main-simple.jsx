import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

// Simple test component
function SimpleApp() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-600">
          GrowED KDU System
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Counselling Management System
        </p>
        <div className="space-y-4">
          <button className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600">
            Login
          </button>
          <button className="w-full bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600">
            Sign Up
          </button>
          <button className="w-full bg-gray-500 text-white py-2 px-4 rounded hover:bg-gray-600">
            Test Backend Connection
          </button>
        </div>
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            If you can see this, React is working!
          </p>
        </div>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(<SimpleApp />)