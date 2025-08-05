import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import NavigationBar from './components/Navbar';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import UserManagement from './components/UserManagement';
import LeaveApplication from './components/LeaveApplication';
import MyLeaves from './components/MyLeaves';
import LeaveRequests from './components/LeaveRequests';
import HolidayManagement from './components/HolidayManagement';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { currentUser } = useAuth();
  
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Main App Component
const AppContent = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return <Login />;
  }

  return (
    <>
      <NavigationBar />
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Admin Routes */}
        <Route 
          path="/users" 
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <UserManagement />
            </ProtectedRoute>
          } 
        />
        
        {/* Manager Routes */}
        <Route 
          path="/leave-requests" 
          element={
            <ProtectedRoute allowedRoles={['MANAGER']}>
              <LeaveRequests />
            </ProtectedRoute>
          } 
        />
        
        {/* Employee Routes */}
        <Route 
          path="/apply-leave" 
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <LeaveApplication />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/my-leaves" 
          element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MyLeaves />
            </ProtectedRoute>
          } 
        />
        
        {/* Shared Routes */}
        <Route path="/holidays" element={<HolidayManagement />} />
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
};

// App Component with AuthProvider
const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App; 