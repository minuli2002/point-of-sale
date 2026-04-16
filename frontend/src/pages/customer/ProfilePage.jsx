import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, Package, ShoppingCart, User, LogOut, Mail, Phone, ShoppingBag } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-teal-600 text-white py-2 px-6 text-center text-sm font-medium">
        Your neighborhood store with a global spirit
      </div>
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <Logo size="md" />
          <div className="flex items-center gap-6">
            <Link to="/home" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600"><Home size={18} /> Home</Link>
            <Link to="/products" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600"><Package size={18} /> Products</Link>
            <Link to="/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600"><ShoppingCart size={18} /> Cart</Link>
            <Link to="/profile" className="flex items-center gap-1.5 text-teal-700 font-semibold border-b-2 border-teal-500 pb-0.5"><User size={18} /> Profile</Link>
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-red-500 hover:text-red-700 text-sm"><LogOut size={16} /> Logout</button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header Card */}
        <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-3xl p-8 text-white mb-8 flex items-center gap-6 shadow-xl">
          <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-md">
            <span className="text-3xl font-bold text-teal-600">{user?.name?.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user?.name}</h1>
            <span className="inline-block mt-1 bg-teal-500 bg-opacity-50 text-white text-xs font-semibold px-3 py-1 rounded-full capitalize">{user?.role}</span>
          </div>
        </div>

        {/* Account Details */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2"><User size={20} className="text-teal-500" /> Account Details</h2>
          <div className="space-y-4">
            {[
              { icon: <User size={18} className="text-teal-400" />, label: "Full Name", value: user?.name },
              { icon: <Mail size={18} className="text-teal-400" />, label: "Email Address", value: user?.email },
              { icon: <Phone size={18} className="text-teal-400" />, label: "Phone Number", value: user?.phone || "Not provided" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-teal-50 rounded-full flex items-center justify-center">{item.icon}</div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">{item.label}</p>
                  <p className="text-gray-800 font-semibold">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order History */}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2"><ShoppingBag size={20} className="text-teal-500" /> Order History</h2>
          <div className="text-center py-10 text-gray-400">
            <ShoppingBag size={48} className="mx-auto mb-3 text-gray-200" />
            <p className="font-medium">No orders yet</p>
            <p className="text-sm mt-1">Your orders will appear here once you start shopping.</p>
            <Link to="/products" className="inline-block mt-4 bg-teal-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-teal-700 transition">Start Shopping</Link>
          </div>
        </div>

        {/* Logout */}
        <button onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 font-semibold py-3.5 rounded-2xl transition-all">
          <LogOut size={20} /> Log Out from Account
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;