import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, Package, ShoppingCart, User, LogOut, Search, Plus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/axios";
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

const ProductsPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cartCount, setCartCount] = useState(0);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const fetchProducts = async (query = "") => {
    try {
      setLoading(true);
      setError("");
      const { data } = await API.get("/products", { params: { q: query } });
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCartCount(readCart().reduce((sum, item) => sum + item.qty, 0));
    fetchProducts();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchProducts(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const addToCart = (product) => {
    const current = readCart();
    const existing = current.find((item) => item.productId === product._id);

    let nextCart;
    if (existing) {
      nextCart = current.map((item) =>
        item.productId === product._id
          ? { ...item, qty: Math.min(item.qty + 1, product.stockQty) }
          : item
      );
    } else {
      nextCart = [
        ...current,
        {
          productId: product._id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          stockQty: product.stockQty,
          qty: 1,
        },
      ];
    }

    writeCart(nextCart);
    setCartCount(nextCart.reduce((sum, item) => sum + item.qty, 0));
  };

  const renderedProducts = useMemo(() => products, [products]);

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
            <Link to="/products" className="flex items-center gap-1.5 text-teal-700 font-semibold border-b-2 border-teal-500 pb-0.5">
              <Package size={18} /> Products
            </Link>
            <Link to="/cart" className="flex items-center gap-1.5 text-gray-600 hover:text-teal-600">
              <ShoppingCart size={18} /> Cart ({cartCount})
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

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Products</h1>
          <div className="relative w-full md:w-96">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU or barcode"
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-500">Loading products...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {renderedProducts.map((product) => (
              <div key={product._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <p className="text-xs text-gray-400 mb-2">{product.sku}</p>
                <h3 className="text-lg font-bold text-gray-800">{product.name}</h3>
                <p className="text-teal-600 font-bold mt-2">LKR {Number(product.price).toFixed(2)}</p>
                <p className="text-sm text-gray-500 mt-1">Stock: {product.stockQty}</p>
                <button
                  onClick={() => addToCart(product)}
                  disabled={product.stockQty <= 0}
                  className="mt-4 w-full flex items-center justify-center gap-2 bg-teal-600 text-white py-2.5 rounded-xl font-semibold hover:bg-teal-700 disabled:opacity-50"
                >
                  <Plus size={16} /> Add to Cart
                </button>
              </div>
            ))}
            {renderedProducts.length === 0 && <p className="text-gray-500">No products found.</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;
