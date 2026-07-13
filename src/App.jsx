import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './app/context/AuthContext.jsx';
import Layout from './app/components/Layout.jsx';
import ProtectedRoute from './app/components/ProtectedRoute.jsx';

// Pages Import
import HomePage from './app/pages/HomePage.jsx';
import LoginPage from './app/pages/LoginPage.jsx';
import SignupPage from './app/pages/SignupPage.jsx';
import DashboardPage from './app/pages/DashboardPage.jsx';
import EventDetailPage from './app/pages/EventDetailPage.jsx';
import CreateEventPage from './app/pages/CreateEventPage.jsx';
import ProfilePage from './app/pages/ProfilePage.jsx';
import MyBookingsPage from './app/pages/MyBookingsPage.jsx';
import AdminDashboardPage from './app/pages/AdminDashboardPage.jsx';
import InvoicePage from './app/pages/InvoicePage.jsx';

function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/event/:id" element={<EventDetailPage />} />

          {/* Protected Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/invoice/:bookingId"
            element={
              <ProtectedRoute>
                <InvoicePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-event"
            element={
              <ProtectedRoute>
                <CreateEventPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute>
                <MyBookingsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback Catch All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}

export default App;
