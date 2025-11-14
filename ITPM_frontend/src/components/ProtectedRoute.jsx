import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  // Get user role from localStorage (or context if you use one)
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  if (!token) {
    // Not logged in
    return <Navigate to="/login" replace />;
  }

  if (userRole !== 'admin') {
    // Not an admin
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white p-8 rounded shadow text-center">
          <h2 className="text-2xl font-bold mb-4 text-red-600">Unauthorized</h2>
          <p className="text-gray-700 mb-4">You do not have permission to access this page.</p>
          <a href="/" className="text-blue-600 hover:underline">Go to Home</a>
        </div>
      </div>
    );
  }

  // Authorized
  return children;
} 