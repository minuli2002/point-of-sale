import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Package, BarChart2, Settings, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";
import DashboardOverview from "../../components/analytics/DashboardOverview";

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
  return (
    <DashboardOverview
      LayoutComponent={AdminLayout}
      title="Dashboard"
      subtitle="See total sales, profit, stock health, and product performance at a glance."
    />
  );
};

export { AdminLayout };
export default AdminDashboard;
