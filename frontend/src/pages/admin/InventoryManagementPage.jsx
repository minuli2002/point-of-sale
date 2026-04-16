import React, { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { AdminLayout } from "./AdminDashboard";
import API from "../../api/axios";

const initialForm = {
  name: "",
  sku: "",
  barcode: "",
  price: "",
  stockQty: "",
};

const InventoryManagementPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProducts = async (searchText = "") => {
    try {
      setLoading(true);
      const { data } = await API.get("/products", {
        params: { q: searchText, includeInactive: true },
      });
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchProducts(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name || "",
      sku: product.sku || "",
      barcode: product.barcode || "",
      price: String(product.price ?? ""),
      stockQty: String(product.stockQty ?? ""),
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      name: form.name,
      sku: form.sku,
      barcode: form.barcode,
      price: Number(form.price),
      stockQty: Number(form.stockQty),
    };

    try {
      if (editing) {
        await API.put(`/products/${editing._id}`, payload);
        setSuccess("Product updated successfully");
      } else {
        await API.post("/products", payload);
        setSuccess("Product created successfully");
      }
      closeForm();
      fetchProducts(query);
    } catch (err) {
      setError(err.response?.data?.message || "Save failed");
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm("Deactivate this product?")) return;
    setError("");
    setSuccess("");
    try {
      await API.delete(`/products/${id}`);
      setSuccess("Product deactivated");
      fetchProducts(query);
    } catch (err) {
      setError(err.response?.data?.message || "Deactivate failed");
    }
  };

  const activeCount = useMemo(
    () => products.filter((product) => product.isActive !== false).length,
    [products]
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Inventory Management</h1>
          <p className="text-gray-500 mt-1">
            {activeCount} active products ({products.length} total)
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition font-semibold shadow"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {(error || success) && (
        <div
          className={`mb-4 px-4 py-3 rounded-xl text-sm ${
            error
              ? "bg-red-50 text-red-600 border border-red-200"
              : "bg-green-50 text-green-600 border border-green-200"
          }`}
        >
          {error || success}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md p-5 mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, SKU, barcode"
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 max-w-2xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              {editing ? "Edit Product" : "Add Product"}
            </h2>
            <button onClick={closeForm}>
              <X size={20} className="text-gray-400 hover:text-gray-600" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["Product Name", "name", "text"],
              ["SKU", "sku", "text"],
              ["Barcode (optional)", "barcode", "text"],
              ["Price", "price", "number"],
              ["Stock Quantity", "stockQty", "number"],
            ].map(([label, key, type]) => (
              <div key={key} className={key === "name" ? "md:col-span-2" : ""}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input
                  type={type}
                  required={key !== "barcode"}
                  min={type === "number" ? 0 : undefined}
                  step={key === "price" ? "0.01" : undefined}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>
            ))}

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition"
              >
                {editing ? "Update Product" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-teal-50 text-teal-700 text-sm">
            <tr>
              {[
                "Name",
                "SKU",
                "Barcode",
                "Price",
                "Stock",
                "Status",
                "Actions",
              ].map((heading) => (
                <th key={heading} className="text-left px-6 py-4 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-gray-400">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-400">
                  No products found
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product._id} className="border-t border-gray-50 hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{product.name}</td>
                  <td className="px-6 py-4 text-gray-600">{product.sku}</td>
                  <td className="px-6 py-4 text-gray-600">{product.barcode || "-"}</td>
                  <td className="px-6 py-4 text-gray-600">LKR {Number(product.price).toFixed(2)}</td>
                  <td className="px-6 py-4 text-gray-600">{product.stockQty}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        product.isActive === false
                          ? "bg-gray-100 text-gray-500"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {product.isActive === false ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex gap-3">
                    <button
                      onClick={() => openEdit(product)}
                      className="text-teal-500 hover:text-teal-700"
                    >
                      <Pencil size={18} />
                    </button>
                    {product.isActive !== false && (
                      <button
                        onClick={() => handleDeactivate(product._id)}
                        className="text-red-400 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default InventoryManagementPage;
