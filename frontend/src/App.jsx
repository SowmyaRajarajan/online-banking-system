import React from 'react';
import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import LoanManagement from './pages/LoanManagement';
import UserDashboard from './pages/UserDashboard';
import Transfer from './pages/Transfer';
import Statements from './pages/Statements';
import Beneficiaries from './pages/Beneficiaries';
import Loans from './pages/Loans';
import Bills from './pages/Bills';
import FixedDeposits from './pages/FixedDeposits';
import Profile from './pages/Profile';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute requireAdmin={true}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="loans" element={<LoanManagement />} />
      </Route>

      {/* User Routes */}
      <Route path="/" element={
        <ProtectedRoute requireAdmin={false}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="transfer" element={<Transfer />} />
        <Route path="statements" element={<Statements />} />
        <Route path="beneficiaries" element={<Beneficiaries />} />
        <Route path="loans" element={<Loans />} />
        <Route path="bills" element={<Bills />} />
        <Route path="fds" element={<FixedDeposits />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}

export default App;
