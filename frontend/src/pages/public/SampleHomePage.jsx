import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Home, Package, ShoppingCart, User, Leaf, Truck, Shield, Star } from "lucide-react";
import Logo from "../../components/Logo";

const SampleHomePage = () => {
  const [modalMsg, setModalMsg] = useState("");

  const showModal = (msg) => setModalMsg(msg);
  const closeModal = () => setModalMsg("");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Banner */}
      <div className="bg-teal-600 text-white py-2 px-6 flex items-center justify-between">
        <div className="flex-1 text-center text-sm font-medium tracking-wide">
          Your neighborhood store with a global spirit
        </div>
        <Link
          to="/signup"
          className="ml-4 bg-white text-teal-700 font-bold px-5 py-1.5 rounded-full text-sm hover:bg-teal-50 transition-all shadow-md whitespace-nowrap"
        >
          SignUp / Login
        </Link>
      </div>

      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <Logo size="md" />
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-1.5 text-teal-700 font-semibold border-b-2 border-teal-500 pb-0.5">
              <Home size={18} /> Home
            </Link>
            <button onClick={() => showModal("Please sign-in or sign-up to continue shopping.")}
              className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600 transition-colors">
              <Package size={18} /> Products
            </button>
            <button onClick={() => showModal("Please sign-in or sign-up to continue shopping.")}
              className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600 transition-colors">
              <ShoppingCart size={18} /> Cart
            </button>
            <button onClick={() => showModal("Please sign-in or sign-up to continue shopping.")}
              className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600 transition-colors">
              <User size={18} /> Profile
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="bg-gradient-to-br from-teal-600 to-teal-800 text-white py-20 px-6 text-center">
        <h1 className="text-5xl font-bold mb-4">Fresh & Quality Groceries</h1>
        <p className="text-xl text-teal-100 mb-8 max-w-2xl mx-auto">
          Shop the finest local and imported products delivered right to your door.
        </p>
        <Link to="/signup"
          className="inline-block bg-white text-teal-700 font-bold px-8 py-3 rounded-full text-lg hover:bg-teal-50 transition-all shadow-lg">
          Start Shopping
        </Link>
      </div>

      {/* Features */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <Leaf size={32} className="text-teal-500" />, title: "Fresh Produce", desc: "Farm-fresh fruits and vegetables sourced locally and globally." },
          { icon: <Truck size={32} className="text-teal-500" />, title: "Fast Delivery", desc: "Same-day and next-day delivery options available." },
          { icon: <Shield size={32} className="text-teal-500" />, title: "Quality Assured", desc: "All products are quality checked before dispatch." },
        ].map((f, i) => (
          <div key={i} className="bg-white rounded-2xl shadow-md p-8 text-center hover:shadow-lg transition-shadow">
            <div className="flex justify-center mb-4">{f.icon}</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{f.title}</h3>
            <p className="text-gray-500">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Featured Products */}
      <div className="bg-white py-14 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-teal-700 mb-10">Featured Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "Organic Apples", price: "LKR 450", cat: "Fruits" },
              { name: "Fresh Milk 1L", price: "LKR 280", cat: "Dairy" },
              { name: "Basmati Rice 5kg", price: "LKR 1,200", cat: "Grains" },
              { name: "Olive Oil 500ml", price: "LKR 1,800", cat: "Oils" },
            ].map((p, i) => (
              <div key={i} className="border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => showModal("Please sign-in or sign-up to continue shopping.")}>
                <div className="bg-teal-50 h-32 rounded-lg flex items-center justify-center mb-3">
                  <Package size={40} className="text-teal-300" />
                </div>
                <span className="text-xs text-purple-600 font-medium" style={{ color: "#c06fd4" }}>{p.cat}</span>
                <h4 className="font-semibold text-gray-800 mt-0.5">{p.name}</h4>
                <p className="text-teal-600 font-bold mt-1">{p.price}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-teal-50 py-14 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-teal-700 mb-10">What Our Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: "Nimasha S.", text: "Green Cart has the freshest produce I've ever bought!" },
              { name: "Kamal P.", text: "Super fast delivery and great prices. Highly recommend!" },
            ].map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-md text-left">
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, j) => <Star key={j} size={16} className="text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="text-gray-600 italic mb-4">"{t.text}"</p>
                <p className="font-semibold text-teal-700">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-teal-800 text-teal-100 py-8 text-center">
        <Logo size="sm" />
        <p className="mt-3 text-sm text-teal-300">© 2025 Green Cart. All rights reserved.</p>
      </footer>

      {/* Modal */}
      {modalMsg && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full text-center">
            <ShoppingCart size={40} className="text-teal-500 mx-auto mb-4" />
            <p className="text-gray-700 font-medium text-lg mb-6">{modalMsg}</p>
            <div className="flex gap-3 justify-center">
              <Link to="/signin" className="bg-teal-600 text-white px-5 py-2 rounded-full font-semibold hover:bg-teal-700 transition">Sign In</Link>
              <button onClick={closeModal} className="border border-gray-300 text-gray-600 px-5 py-2 rounded-full hover:bg-gray-50 transition">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SampleHomePage;