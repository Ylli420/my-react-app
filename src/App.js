import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfilePage from './pages/ProfilePage';
import TransactionsPage from './pages/TransactionsPage';
import SavingsGoalsPage from './pages/SavingsGoalsPage';
import ProtectedRoute from './ProtectedRoute';
import ForgotPasswordForm from './components/ForgotPasswordForm';
import ResetPasswordForm from './components/ResetPasswordForm';
import DashboardLayout from './components/DashboardLayout';
import SummaryPage from './pages/SummaryPage';
import CurrencySelector from './components/CurrencySelector';
import CategoriesPage from './pages/CategoriesPage';
import Notifications from './components/Notifications';

function App() {
  return (
    <Router>
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F8FAFB' }}>
        <Box component="main" sx={{ flexGrow: 1, p: 0 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPasswordForm />} />
            <Route path="/reset-password" element={<ResetPasswordForm />} />
            <Route
  path="/summary"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <SummaryPage />
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
         <Route
  path="/notifications"
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <Notifications/>
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
            <Route
  path="/exchange-rates" 
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <CurrencySelector/>
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
         <Route
  path="/categories" 
  element={
    <ProtectedRoute>
      <DashboardLayout>
        <CategoriesPage/>
      </DashboardLayout>
    </ProtectedRoute>
  }
/>
            <Route
              path="/profilePage"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <TransactionsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/savings-goals"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <SavingsGoalsPage />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Box>
      </Box>
    </Router>
  );
}

export default App;
