import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

import Login from "./pages/Login.jsx"; 
import MainDashboard from "./components/DashboardLayout.jsx"; 
import ColdRooms from "./pages/ColdRooms.jsx"; // Naya page import kiya

// Protected Route Component: Jo sirf authenticated users ko andar jaane dega
const ProtectedRoute = ({ user, children }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" replace /> : <Login />} 
        />

        {/* Dashboard and Protected Routes inside Layout */}
        <Route 
          path="/*" 
          element={
            <ProtectedRoute user={user}>
              <MainDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Fallback Route: Agar koi galat URL likhe toh redirect ho jaye */}
        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </Router>
  );
}

export default App;