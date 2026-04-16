import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import SampleHomePage from "./pages/public/SampleHomePage";
import SignInPage from "./pages/public/SignInPage";
import SignUpPage from "./pages/public/SignUpPage";

import HomePage from "./pages/customer/HomePage";
import ProfilePage from "./pages/customer/ProfilePage";
import ProductsPage from "./pages/customer/ProductsPage";
import CartPage from "./pages/customer/CartPage";

import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import CustomerManagement from "./pages/admin/CustomerManagement";
import AdminManagement from "./pages/admin/AdminManagement";
import ManagerManagement from "./pages/admin/ManagerManagement";
import CashierManagement from "./pages/admin/CashierManagement";
import SettingsPage from "./pages/admin/SettingsPage";
import InventoryManagementPage from "./pages/admin/InventoryManagementPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";

import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerInventoryPage from "./pages/manager/ManagerInventoryPage";
import ManagerReportsPage from "./pages/manager/ManagerReportsPage";
import CashierDashboard from "./pages/cashier/CashierDashboard";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<SampleHomePage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />

          {/* Customer */}
          <Route path="/home" element={<ProtectedRoute roles={["customer"]}><HomePage /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute roles={["customer"]}><ProductsPage /></ProtectedRoute>} />
          <Route path="/cart" element={<ProtectedRoute roles={["customer"]}><CartPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute roles={["customer"]}><ProfilePage /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><UserManagement /></ProtectedRoute>} />
          <Route path="/admin/customers" element={<ProtectedRoute roles={["admin"]}><CustomerManagement /></ProtectedRoute>} />
          <Route path="/admin/admins" element={<ProtectedRoute roles={["admin"]}><AdminManagement /></ProtectedRoute>} />
          <Route path="/admin/managers" element={<ProtectedRoute roles={["admin"]}><ManagerManagement /></ProtectedRoute>} />
          <Route path="/admin/cashiers" element={<ProtectedRoute roles={["admin"]}><CashierManagement /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute roles={["admin"]}><SettingsPage /></ProtectedRoute>} />
          <Route path="/admin/inventory" element={<ProtectedRoute roles={["admin"]}><InventoryManagementPage /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute roles={["admin"]}><AdminReportsPage /></ProtectedRoute>} />

          {/* Manager */}
          <Route path="/manager/dashboard" element={<ProtectedRoute roles={["manager"]}><ManagerDashboard /></ProtectedRoute>} />
          <Route path="/manager/inventory" element={<ProtectedRoute roles={["manager"]}><ManagerInventoryPage /></ProtectedRoute>} />
          <Route path="/manager/sales" element={<ProtectedRoute roles={["manager"]}><ManagerReportsPage /></ProtectedRoute>} />
          <Route path="/manager/reports" element={<ProtectedRoute roles={["manager"]}><ManagerReportsPage /></ProtectedRoute>} />

          {/* Cashier */}
          <Route path="/cashier/dashboard" element={<ProtectedRoute roles={["cashier"]}><CashierDashboard /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;