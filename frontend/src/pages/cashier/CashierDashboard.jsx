import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Search, Plus, Minus, Trash2, ReceiptText, CreditCard, Coins, Calendar, BarChart3 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/axios";
import Logo from "../../components/Logo";

const CashierDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [manualDiscountPercentage, setManualDiscountPercentage] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [amountReceived, setAmountReceived] = useState("");
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [sales, setSales] = useState([]);
  const [dailyReport, setDailyReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const fetchProducts = async (query = "") => {
    try {
      const { data } = await API.get("/products", { params: { q: query } });
      setProducts(data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products");
    }
  };

  const fetchSales = async () => {
    try {
      const { data } = await API.get("/sales");
      setSales(data || []);
    } catch {}
  };

  const fetchDailyReport = useCallback(async () => {
    try {
      const { data } = await API.get("/sales/reports/daily", { params: { date: dailyDate } });
      setDailyReport(data);
    } catch {}
  }, [dailyDate]);

  const fetchMonthlyReport = useCallback(async () => {
    try {
      const { data } = await API.get("/sales/reports/monthly", { params: { month } });
      setMonthlyReport(data);
    } catch {}
  }, [month]);

  useEffect(() => {
    fetchProducts();
    fetchSales();
    fetchDailyReport();
    fetchMonthlyReport();
  }, [fetchDailyReport, fetchMonthlyReport]);

  useEffect(() => {
    const t = setTimeout(() => fetchProducts(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const addToCart = (product) => {
    setError("");
    setMessage("");
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id
            ? {
                ...item,
                qty: Math.min(item.qty + 1, product.stockQty),
              }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          stockQty: product.stockQty,
          qty: 1,
        },
      ];
    });
  };

  const updateQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const nextQty = item.qty + delta;
          if (nextQty < 1) return null;
          if (nextQty > item.stockQty) return item;
          return { ...item, qty: nextQty };
        })
        .filter(Boolean)
    );
  };

  const removeItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }, [cart]);

  const discountPreview = useMemo(() => {
    const pct = Number(manualDiscountPercentage || 0);
    return (subtotal * pct) / 100;
  }, [subtotal, manualDiscountPercentage]);

  const totalPreview = useMemo(() => {
    return Math.max(subtotal - discountPreview, 0);
  }, [subtotal, discountPreview]);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setError("Cart is empty");
      return;
    }

    setError("");
    setMessage("");
    setLoadingCheckout(true);

    try {
      const payload = {
        items: cart.map((item) => ({ productId: item.productId, qty: item.qty })),
        manualDiscountPercentage: Number(manualDiscountPercentage || 0),
        paymentMethod,
        amountReceived: paymentMethod === "cash" ? Number(amountReceived || 0) : 0,
      };

      const { data } = await API.post("/sales", payload);

      setMessage(`Sale completed. Invoice: ${data.invoiceNo}`);
      setCart([]);
      setAmountReceived("");
      setManualDiscountPercentage(0);

      await Promise.all([fetchProducts(search), fetchSales(), fetchDailyReport(), fetchMonthlyReport()]);
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed");
    } finally {
      setLoadingCheckout(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-teal-800 text-white px-4 md:px-8 py-4 flex items-center justify-between shadow-lg">
        <Logo size="sm" />
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-teal-200 text-xs">Logged in as</p>
            <p className="font-semibold text-sm">{user?.name}</p>
          </div>
          <button onClick={handleLogout}
            className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition text-sm font-semibold">
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Sales Billing</h1>
          <p className="text-gray-500 text-sm mt-1">Create bills, collect payment, and save sales to database</p>
        </div>

        {(error || message) && (
          <div
            className={`px-4 py-3 rounded-xl text-sm ${
              error
                ? "bg-red-50 text-red-600 border border-red-200"
                : "bg-green-50 text-green-600 border border-green-200"
            }`}
          >
            {error || message}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white rounded-2xl shadow-md p-6">
            <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Search size={20} className="text-teal-500" /> Search Products
            </h2>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, or barcode"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800"
            />

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-80 overflow-auto pr-1">
              {products.map((p) => (
                <div key={p._id} className="border border-gray-100 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-gray-800">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.sku} • Stock: {p.stockQty}</p>
                    <p className="text-sm text-teal-600 font-bold mt-1">LKR {p.price.toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => addToCart(p)}
                    disabled={p.stockQty <= 0}
                    className="flex items-center gap-1 bg-teal-600 text-white px-3 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50"
                  >
                    <Plus size={16} /> Add
                  </button>
                </div>
              ))}
              {products.length === 0 && <p className="text-sm text-gray-400">No products found</p>}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <ReceiptText size={20} className="text-teal-500" /> Cart & Payment
            </h2>

            <div className="space-y-3 max-h-56 overflow-auto pr-1">
              {cart.length === 0 ? (
                <p className="text-sm text-gray-400">Cart is empty</p>
              ) : (
                cart.map((item) => (
                  <div key={item.productId} className="border border-gray-100 rounded-xl p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-500">LKR {item.price.toFixed(2)} x {item.qty}</p>
                      </div>
                      <button onClick={() => removeItem(item.productId)} className="text-red-500 hover:text-red-700">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <button onClick={() => updateQty(item.productId, -1)} className="p-1.5 bg-gray-100 rounded">
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-medium w-6 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.productId, 1)} className="p-1.5 bg-gray-100 rounded">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 border-t border-gray-100 pt-4 space-y-3">
              <div>
                <label className="text-sm text-gray-600">Manual Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={manualDiscountPercentage}
                  onChange={(e) => setManualDiscountPercentage(e.target.value)}
                  className="w-full mt-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Payment Method</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    onClick={() => setPaymentMethod("cash")}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold border ${
                      paymentMethod === "cash"
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-white text-gray-700 border-gray-200"
                    }`}
                  >
                    <Coins size={16} /> Cash
                  </button>
                  <button
                    onClick={() => setPaymentMethod("card")}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2 text-sm font-semibold border ${
                      paymentMethod === "card"
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-white text-gray-700 border-gray-200"
                    }`}
                  >
                    <CreditCard size={16} /> Card
                  </button>
                </div>
              </div>

              {paymentMethod === "cash" && (
                <div>
                  <label className="text-sm text-gray-600">Amount Received</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    className="w-full mt-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                  />
                </div>
              )}

              <div className="bg-gray-50 rounded-xl p-3 text-sm space-y-1">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>LKR {subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Discount (preview)</span><span>- LKR {discountPreview.toFixed(2)}</span></div>
                <div className="flex justify-between font-bold text-gray-800 border-t border-gray-200 pt-2"><span>Total (preview)</span><span>LKR {totalPreview.toFixed(2)}</span></div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loadingCheckout || cart.length === 0}
                className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition disabled:opacity-60"
              >
                {loadingCheckout ? "Processing..." : "Complete Sale"}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="font-bold text-gray-800 mb-4">Recent Sales (Database)</h2>
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="py-2">Invoice</th>
                    <th className="py-2">Method</th>
                    <th className="py-2">Total</th>
                    <th className="py-2">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.slice(0, 10).map((sale) => (
                    <tr key={sale._id} className="border-b border-gray-50">
                      <td className="py-2 text-gray-700 font-medium">{sale.invoiceNo}</td>
                      <td className="py-2 capitalize text-gray-600">{sale.paymentMethod}</td>
                      <td className="py-2 text-teal-700 font-semibold">LKR {Number(sale.total).toFixed(2)}</td>
                      <td className="py-2 text-gray-500">{new Date(sale.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-gray-400">No sales recorded yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-md p-6 space-y-6">
            <h2 className="font-bold text-gray-800 flex items-center gap-2"><BarChart3 size={18} className="text-teal-500" /> Daily / Monthly Reports</h2>

            <div>
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <label className="text-sm text-gray-600">Daily Date</label>
                  <input
                    type="date"
                    value={dailyDate}
                    onChange={(e) => setDailyDate(e.target.value)}
                    className="w-full mt-1 border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <button onClick={fetchDailyReport} className="bg-teal-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700">
                  <Calendar size={16} className="inline mr-1" /> Load
                </button>
              </div>
              {dailyReport && (
                <div className="mt-3 bg-gray-50 rounded-xl p-3 text-sm space-y-1">
                  <p>Total Sales: <span className="font-bold">LKR {Number(dailyReport.totalSalesAmount || 0).toFixed(2)}</span></p>
                  <p>Transactions: <span className="font-bold">{dailyReport.totalTransactions || 0}</span></p>
                  <p>Cash: <span className="font-bold">LKR {Number(dailyReport.cashSales || 0).toFixed(2)}</span></p>
                  <p>Card: <span className="font-bold">LKR {Number(dailyReport.cardSales || 0).toFixed(2)}</span></p>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <label className="text-sm text-gray-600">Monthly Report (YYYY-MM)</label>
                  <input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full mt-1 border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <button onClick={fetchMonthlyReport} className="bg-teal-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-teal-700">
                  Load
                </button>
              </div>
              {monthlyReport && (
                <div className="mt-3 bg-gray-50 rounded-xl p-3 text-sm space-y-1">
                  <p>Total Sales: <span className="font-bold">LKR {Number(monthlyReport.totalSalesAmount || 0).toFixed(2)}</span></p>
                  <p>Transactions: <span className="font-bold">{monthlyReport.totalTransactions || 0}</span></p>
                  <p>Avg Bill: <span className="font-bold">LKR {Number(monthlyReport.averageBillValue || 0).toFixed(2)}</span></p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CashierDashboard;