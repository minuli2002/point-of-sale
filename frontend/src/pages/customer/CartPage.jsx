import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, Package, ShoppingCart, User, LogOut, Plus, Minus, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

const CART_KEY = "customer_cart";

const readCart = () => {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
};

const CartPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState(readCart());

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const setAndStoreCart = (nextCart) => {
    setCart(nextCart);
    writeCart(nextCart);
  };

  const updateQty = (productId, delta) => {
    const nextCart = cart
      .map((item) => {
        if (item.productId !== productId) return item;
        const nextQty = item.qty + delta;
        if (nextQty < 1) return null;
        if (nextQty > item.stockQty) return item;
        return { ...item, qty: nextQty };
      })
      .filter(Boolean);

    setAndStoreCart(nextCart);
  };

  const removeItem = (productId) => {
    setAndStoreCart(cart.filter((item) => item.productId !== productId));
  };

  const clearCart = () => setAndStoreCart([]);

  const totals = useMemo(() => {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    return { count, subtotal };
  }, [cart]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-teal-600 text-white py-2 px-6 text-center text-sm font-medium">
        Your neighborhood store with a global spirit
      </div>

      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <Logo size="md" />
          <div className="flex items-center gap-6">
            <Link to="/home" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600">
              <Home size={18} /> Home
            </Link>
            <Link to="/products" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600">
              <Package size={18} /> Products
            </Link>
            <Link to="/cart" className="flex items-center gap-1.5 text-teal-700 font-semibold border-b-2 border-teal-500 pb-0.5">
              <ShoppingCart size={18} /> Cart ({totals.count})
            </Link>
            <Link to="/profile" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600">
              <User size={18} /> Profile
            </Link>
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-red-500 hover:text-red-700 text-sm">
              <LogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Your Cart</h1>
          {cart.length > 0 && (
            <button onClick={clearCart} className="text-red-600 text-sm font-semibold hover:underline">
              Clear Cart
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
            <p className="text-gray-500">Your cart is empty.</p>
            <Link to="/products" className="inline-block mt-4 bg-teal-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-teal-700">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 text-gray-500 text-sm">
                  <tr>
                    <th className="text-left px-5 py-3">Item</th>
                    <th className="text-left px-5 py-3">Price</th>
                    <th className="text-left px-5 py-3">Qty</th>
                    <th className="text-left px-5 py-3">Total</th>
                    <th className="text-left px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.productId} className="border-t border-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800">{item.name}</p>
                        <p className="text-xs text-gray-400">{item.sku}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-700">LKR {Number(item.price).toFixed(2)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => updateQty(item.productId, -1)} className="p-1 bg-gray-100 rounded hover:bg-gray-200">
                            <Minus size={14} />
                          </button>
                          <span className="font-semibold text-gray-700 w-6 text-center">{item.qty}</span>
                          <button onClick={() => updateQty(item.productId, 1)} className="p-1 bg-gray-100 rounded hover:bg-gray-200">
                            <Plus size={14} />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4 font-semibold text-teal-700">LKR {(item.price * item.qty).toFixed(2)}</td>
                      <td className="px-5 py-4">
                        <button onClick={() => removeItem(item.productId)} className="text-red-500 hover:text-red-700">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-5 h-fit">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Summary</h2>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between text-gray-600">
                  <span>Items</span>
                  <span>{totals.count}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>LKR {totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-800 font-bold border-t border-gray-100 pt-2">
                  <span>Total</span>
                  <span>LKR {totals.subtotal.toFixed(2)}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mb-3">Customer checkout flow is pending. Use cashier billing flow for final sales processing.</p>
              <Link to="/products" className="block text-center bg-teal-600 text-white py-2.5 rounded-xl font-semibold hover:bg-teal-700">
                Add More Products
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
