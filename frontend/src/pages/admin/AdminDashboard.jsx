import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Package, BarChart2, Settings, LogOut, TrendingUp, ShoppingCart, UserCheck, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

const AdminLayout = ({ children }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => { logout(); navigate("/"); };

  const navItems = [
    { path: "/admin/dashboard", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { path: "/admin/users", icon: <Users size={20} />, label: "User Management" },
    { path: "/admin/inventory", icon: <Package size={20} />, label: "Inventory Management" },
    { path: "/admin/reports", icon: <BarChart2 size={20} />, label: "Reports & Analytics" },
    { path: "/admin/settings", icon: <Settings size={20} />, label: "Settings" },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      <aside className="w-64 bg-teal-800 text-white flex flex-col min-h-screen fixed left-0 top-0 z-40">
        <div className="p-6 border-b border-teal-700">
          <Logo size="sm" />
          <p className="text-teal-300 text-xs mt-2">Admin Panel</p>
        </div>
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map(item => (
            <Link key={item.path} to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium
                ${location.pathname === item.path ? "bg-teal-600 text-white shadow" : "text-teal-200 hover:bg-teal-700"}`}>
              {item.icon} {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-teal-700">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-300 hover:bg-teal-700 transition-all text-sm font-medium">
            <LogOut size={20} /> Log Out
          </button>
        </div>
      </aside>
      <main className="ml-64 flex-1 p-8">{children}</main>
    </div>
  );
};

const AdminDashboard = () => {
  const { user } = useAuth();
  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.name}!</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { label: "Total Customers", value: "—", icon: <UserCheck size={24} />, color: "bg-teal-500" },
          { label: "Total Orders", value: "—", icon: <ShoppingCart size={24} />, color: "bg-purple-500" },
          { label: "Revenue", value: "—", icon: <TrendingUp size={24} />, color: "bg-green-500" },
          { label: "Pending Issues", value: "—", icon: <AlertCircle size={24} />, color: "bg-orange-400" },
        ].map((card, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-md p-6 flex items-center gap-4">
            <div className={`${card.color} text-white w-14 h-14 rounded-2xl flex items-center justify-center shadow`}>{card.icon}</div>
            <div>
              <p className="text-gray-500 text-sm">{card.label}</p>
              <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl shadow-md p-8 text-center text-gray-400">
        <LayoutDashboard size={48} className="mx-auto mb-3 text-gray-200" />
        <p className="font-medium text-lg">Dashboard Overview</p>
        <p className="text-sm mt-1">Analytics and charts will appear here as data grows.</p>
      </div>
    </AdminLayout>
  );
};

export { AdminLayout };
export default AdminDashboard;