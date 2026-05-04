import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import './App.css';

import AuthPage from './pages/AuthPage';
import MainPage from './pages/MainPage';

function AppContent() {
  const authContext = React.useContext(AuthContext);
  
  if (authContext.loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Routes>
      <Route 
        path="/" 
        element={authContext.user ? <MainPage /> : <Navigate to="/auth" />} 
      />
      <Route 
        path="/auth" 
        element={authContext.user ? <Navigate to="/" /> : <AuthPage />} 
      />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;