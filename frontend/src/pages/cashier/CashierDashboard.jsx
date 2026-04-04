import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Search, ScanLine, Receipt, CheckCircle, Package } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

const CashierDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [barcode, setBarcode] = useState("");
  const [search, setSearch] = useState("");
  const [scanned, setScanned] = useState([]);
  const handleLogout = () => { logout(); navigate("/"); };

  const mockScan = () => {
    if (!barcode) return;
    setScanned(prev => [...prev, { id: barcode, name: "Sample Product", price: 299, qty: 1 }]);
    setBarcode("");
  };

  const total = scanned.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-teal-800 text-white px-8 py-4 flex items-center justify-between shadow-lg">
        <Logo size="sm" />
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-teal-200 text-xs">Logged in as</p>
            <p className="font-semibold text-sm">{user?.name}</p>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition text-sm font-semibold">
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Cashier Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Process transactions for customers</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Scanner & Search */}
          <div className="lg:col-span-2 space-y-6">
            {/* Scan */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><ScanLine size={20} className="text-teal-500" /> Scan Product</h2>
              <div className="flex gap-3">
                <input value={barcode} onChange={e => setBarcode(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && mockScan()}
                  placeholder="Scan or enter barcode..."
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800" />
                <button onClick={mockScan}
                  className="bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition font-semibold">Add</button>
              </div>
            </div>

            {/* Search */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Search size={20} className="text-teal-500" /> Search Product</h2>
              <div className="flex gap-3">
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search by name or code..."
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800" />
                <button className="bg-gray-100 text-gray-600 px-5 py-2.5 rounded-xl hover:bg-gray-200 transition font-semibold">Search</button>
              </div>
              {search && (
                <div className="mt-4 p-4 bg-gray-50 rounded-xl text-center text-gray-400 text-sm">
                  <Package size={32} className="mx-auto mb-2 text-gray-200" />
                  Product search results will appear here.
                </div>
              )}
            </div>

            {/* Scanned Items */}
            <div className="bg-white rounded-2xl shadow-md p-6">
              <h2 className="font-bold text-gray-800 mb-4">Scanned Items</h2>
              {scanned.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <ScanLine size={36} className="mx-auto mb-2 text-gray-200" />
                  <p className="text-sm">No items scanned yet</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="text-xs text-gray-400 uppercase border-b border-gray-100">
                    <tr>
                      {["Item", "Price", "Qty", "Total"].map(h => <th key={h} className="text-left py-2">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {scanned.map((item, i) => (
                      <tr key={i} className="border-b border-gray-50">
                        <td className="py-3 font-medium text-gray-800">{item.name}</td>
                        <td className="py-3 text-gray-600">LKR {item.price}</td>
                        <td className="py-3 text-gray-600">{item.qty}</td>
                        <td className="py-3 text-teal-600 font-semibold">LKR {item.price * item.qty}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Right: Receipt */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-md p-6 sticky top-6">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Receipt size={20} className="text-teal-500" /> Transaction Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Subtotal</span><span>LKR {total}</span>
                </div>
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Tax (0%)</span><span>LKR 0</span>
                </div>
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Discount</span><span>LKR 0</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-800">
                  <span>Total</span><span className="text-teal-600">LKR {total}</span>
                </div>
              </div>
              <button disabled={scanned.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition disabled:opacity-40 disabled:cursor-not-allowed">
                <CheckCircle size={18} /> Issue Receipt
              </button>
              {scanned.length > 0 && (
                <button onClick={() => setScanned([])}
                  className="w-full mt-2 text-red-500 hover:text-red-700 text-sm font-medium py-2">
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CashierDashboard;