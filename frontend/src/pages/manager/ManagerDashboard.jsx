import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, BarChart2, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";
import DashboardOverview from "../../components/analytics/DashboardOverview";

const ManagerLayout = ({ children }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => { logout(); navigate("/"); };

  const navItems = [
    { path: "/manager/dashboard", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { path: "/manager/inventory", icon: <Package size={20} />, label: "Inventory Management" },
    { path: "/manager/sales", icon: <ShoppingBag size={20} />, label: "Sales Management" },
    { path: "/manager/reports", icon: <BarChart2 size={20} />, label: "Reports & Analytics" },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      <aside className="w-64 bg-teal-800 text-white flex flex-col min-h-screen fixed left-0 top-0 z-40">
        <div className="p-6 border-b border-teal-700">
          <Logo size="sm" />
          <p className="text-teal-300 text-xs mt-2">Manager Panel</p>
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

const ManagerDashboard = () => {
  return (
    <DashboardOverview
      LayoutComponent={ManagerLayout}
      title="Manager Dashboard"
      subtitle="Track product movement, inventory health, sales, and profit from the manager workspace."
    />
  );
};

export { ManagerLayout };
export default ManagerDashboard;
