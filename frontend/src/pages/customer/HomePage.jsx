import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, Package, ShoppingCart, User, LogOut, Leaf, Truck, Shield } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

const HomePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Banner */}
      <div className="bg-teal-600 text-white py-2 px-6 text-center text-sm font-medium">
        Your neighborhood store with a global spirit
      </div>

      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <Logo size="md" />
          <div className="flex items-center gap-6">
            <Link to="/home" className="flex items-center gap-1.5 text-teal-700 font-semibold border-b-2 border-teal-500 pb-0.5">
              <Home size={18} /> Home
            </Link>
            <Link to="/products" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600 transition-colors">
              <Package size={18} /> Products
            </Link>
            <Link to="/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600 transition-colors">
              <ShoppingCart size={18} /> Cart
            </Link>
            <Link to="/profile" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600 transition-colors">
              <User size={18} /> Profile
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-red-500 hover:text-red-700 transition-colors text-sm">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="bg-gradient-to-br from-teal-600 to-teal-800 text-white py-16 px-6 text-center">
        <h1 className="text-4xl font-bold mb-3">Welcome back, {user?.name?.split(" ")[0]}! 👋</h1>
        <p className="text-teal-100 text-lg mb-6">Discover fresh produce and quality groceries.</p>
        <Link to="/products" className="inline-block bg-white text-teal-700 font-bold px-8 py-3 rounded-full text-lg hover:bg-teal-50 transition-all shadow-lg">
          Browse Products
        </Link>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <Leaf size={32} className="text-teal-500" />, title: "Fresh Produce", desc: "Farm-fresh items sourced locally." },
          { icon: <Truck size={32} className="text-teal-500" />, title: "Fast Delivery", desc: "Same-day delivery available." },
          { icon: <Shield size={32} className="text-teal-500" />, title: "Quality Assured", desc: "All products quality checked." },
        ].map((f, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-md p-8 text-center hover:shadow-lg transition-shadow">
            <div className="flex justify-center mb-4">{f.icon}</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{f.title}</h3>
            <p className="text-gray-500">{f.desc}</p>
          </div>
        ))}
      </div>

      <footer className="bg-teal-800 text-teal-100 py-6 text-center text-sm">
        © 2025 Green Cart. All rights reserved.
      </footer>
    </div>
  );
};

export default HomePage;