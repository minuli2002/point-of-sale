import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, BarChart2, LogOut, TrendingUp, ClipboardList } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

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
  const { user } = useAuth();

  return (
    <ManagerLayout>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Manager Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome, {user?.name}!</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: "Total Products", value: "—", icon: <Package size={24} />, color: "bg-teal-500" },
            { label: "Sales Today", value: "—", icon: <TrendingUp size={24} />, color: "bg-purple-500" },
            { label: "Pending Orders", value: "—", icon: <ClipboardList size={24} />, color: "bg-orange-400" },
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
          <p className="font-medium text-lg">Manager Overview</p>
          <p className="text-sm mt-1">Inventory and sales analytics will appear here.</p>
        </div>
    </ManagerLayout>
  );
};

export { ManagerLayout };
export default ManagerDashboard;