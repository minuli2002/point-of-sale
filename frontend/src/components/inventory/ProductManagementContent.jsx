import React, { useEffect, useMemo, useState } from "react";
import { Package, Plus, Pencil, Trash2, RefreshCw, X } from "lucide-react";
import API from "../../api/axios";
import {
  MetricCard,
  SectionCard,
  formatCurrency,
  formatNumber,
} from "../analytics/InsightWidgets";

const initialForm = {
  name: "",
  sku: "",
  barcode: "",
  price: "",
  costPrice: "",
  stockQty: "",
};

const ProductManagementContent = ({ LayoutComponent, pageTitle, subtitle }) => {
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [stockLoadingId, setStockLoadingId] = useState("");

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

  const fetchSummary = async () => {
    try {
      setLoadingSummary(true);
      const { data } = await API.get("/products/summary");
      setSummary(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load inventory summary");
    } finally {
      setLoadingSummary(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchSummary();
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => fetchProducts(query), 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setForm(initialForm);
  };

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
      costPrice: String(product.costPrice ?? 0),
      stockQty: String(product.stockQty ?? ""),
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const refreshInventory = async () => {
    await Promise.all([fetchProducts(query), fetchSummary()]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      name: form.name,
      sku: form.sku,
      barcode: form.barcode,
      price: Number(form.price),
      costPrice: Number(form.costPrice || 0),
      stockQty: Number(form.stockQty),
    };

    try {
      if (editing) {
        await API.put(`/products/${editing._id}`, payload);
        setSuccess("Product updated successfully.");
      } else {
        await API.post("/products", payload);
        setSuccess("Product created successfully.");
      }

      closeForm();
      await refreshInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    }
  };

  const handleDeactivate = async (productId) => {
    if (!window.confirm("Deactivate this product?")) return;

    setError("");
    setSuccess("");

    try {
      await API.delete(`/products/${productId}`);
      setSuccess("Product deactivated successfully.");
      await refreshInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to deactivate product");
    }
  };

  const handleStockAdjustment = async (productId, adjustment) => {
    setError("");
    setSuccess("");
    setStockLoadingId(productId);

    try {
      await API.patch(`/products/${productId}/stock`, { adjustment });
      setSuccess("Stock updated successfully.");
      await refreshInventory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update stock");
    } finally {
      setStockLoadingId("");
    }
  };

  const activeProducts = useMemo(
    () => products.filter((product) => product.isActive !== false),
    [products]
  );

  const summaryCards = [
    {
      label: "Active Products",
      value: loadingSummary ? "..." : formatNumber(summary?.summary?.activeProducts || activeProducts.length),
      hint: `${formatNumber(summary?.summary?.inactiveProducts || 0)} inactive items`,
      tone: "teal",
    },
    {
      label: "Low Stock Items",
      value: loadingSummary ? "..." : formatNumber(summary?.summary?.lowStockProducts || 0),
      hint: `Threshold: ${summary?.threshold || 5} units`,
      tone: "orange",
    },
    {
      label: "Out of Stock",
      value: loadingSummary ? "..." : formatNumber(summary?.summary?.outOfStockProducts || 0),
      hint: "Need replenishment soon",
      tone: "rose",
    },
    {
      label: "Retail Stock Value",
      value: loadingSummary ? "..." : formatCurrency(summary?.summary?.stockRetailValue || 0),
      hint: `Cost value: ${formatCurrency(summary?.summary?.stockCostValue || 0)}`,
      tone: "indigo",
    },
  ];

  return (
    <LayoutComponent>
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{pageTitle}</h1>
          <p className="text-gray-500 mt-1">{subtitle}</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition font-semibold shadow"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      {(error || success) && (
        <div
          className={`mb-5 px-4 py-3 rounded-xl text-sm ${
            error
              ? "bg-red-50 text-red-600 border border-red-200"
              : "bg-green-50 text-green-600 border border-green-200"
          }`}
        >
          {error || success}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {summaryCards.map((card) => (
          <MetricCard key={card.label} {...card} />
        ))}
      </div>

      <SectionCard
        title="Inventory Controls"
        subtitle="Search the catalog, create products, edit details, and adjust stock levels."
        action={
          <button
            onClick={refreshInventory}
            className="inline-flex items-center gap-2 text-sm font-medium text-teal-700 bg-teal-50 px-4 py-2 rounded-xl hover:bg-teal-100"
          >
            <RefreshCw size={16} /> Refresh
          </button>
        }
      >
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, SKU, or barcode"
          className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-400 mb-6"
        />

        {showForm ? (
          <div className="border border-gray-100 rounded-2xl p-6 mb-6 bg-gray-50">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-gray-800">
                  {editing ? "Edit Product" : "Add Product"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Save product details and stock data directly to the database.
                </p>
              </div>
              <button onClick={closeForm} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ["Product Name", "name", "text"],
                ["SKU", "sku", "text"],
                ["Barcode (optional)", "barcode", "text"],
                ["Selling Price", "price", "number"],
                ["Cost Price", "costPrice", "number"],
                ["Stock Quantity", "stockQty", "number"],
              ].map(([label, key, type]) => (
                <div key={key} className={key === "name" ? "md:col-span-2" : ""}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                  <input
                    type={type}
                    required={!label.includes("optional")}
                    min={type === "number" ? 0 : undefined}
                    step={key.includes("Price") || key === "price" || key === "costPrice" ? "0.01" : undefined}
                    value={form[key]}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, [key]: event.target.value }))
                    }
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
        ) : null}

        <div className="overflow-auto">
          <table className="w-full min-w-[980px]">
            <thead className="bg-teal-50 text-teal-700 text-sm">
              <tr>
                {[
                  "Name",
                  "SKU",
                  "Barcode",
                  "Sell Price",
                  "Cost Price",
                  "Margin",
                  "Stock",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th key={heading} className="text-left px-5 py-4 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-gray-400">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-gray-400">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const stockWarning =
                    product.isActive !== false && Number(product.stockQty) <= (summary?.threshold || 5);

                  return (
                    <tr key={product._id} className="border-t border-gray-50 hover:bg-gray-50">
                      <td className="px-5 py-4 font-medium text-gray-800">{product.name}</td>
                      <td className="px-5 py-4 text-gray-600">{product.sku}</td>
                      <td className="px-5 py-4 text-gray-600">{product.barcode || "-"}</td>
                      <td className="px-5 py-4 text-gray-600">{formatCurrency(product.price)}</td>
                      <td className="px-5 py-4 text-gray-600">
                        {formatCurrency(product.costPrice || 0)}
                      </td>
                      <td className="px-5 py-4 text-emerald-600 font-semibold">
                        {formatCurrency(Number(product.price || 0) - Number(product.costPrice || 0))}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-semibold ${
                              stockWarning ? "text-orange-600" : "text-gray-700"
                            }`}
                          >
                            {formatNumber(product.stockQty)}
                          </span>
                          {product.isActive !== false ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleStockAdjustment(product._id, -1)}
                                disabled={stockLoadingId === product._id || product.stockQty <= 0}
                                className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-40"
                              >
                                -
                              </button>
                              <button
                                onClick={() => handleStockAdjustment(product._id, 1)}
                                disabled={stockLoadingId === product._id}
                                className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100 disabled:opacity-40"
                              >
                                +
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            product.isActive === false
                              ? "bg-gray-100 text-gray-500"
                              : stockWarning
                              ? "bg-orange-100 text-orange-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {product.isActive === false
                            ? "Inactive"
                            : stockWarning
                            ? "Low Stock"
                            : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => openEdit(product)}
                            className="text-teal-600 hover:text-teal-800"
                            title="Edit product"
                          >
                            <Pencil size={18} />
                          </button>
                          {product.isActive !== false ? (
                            <button
                              onClick={() => handleDeactivate(product._id)}
                              className="text-red-500 hover:text-red-700"
                              title="Deactivate product"
                            >
                              <Trash2 size={18} />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8">
        <SectionCard
          title="Low Stock Watchlist"
          subtitle="Products that need replenishment attention."
        >
          <div className="space-y-3">
            {(summary?.lowStockItems || []).length === 0 ? (
              <p className="text-sm text-gray-400">No low stock items right now.</p>
            ) : (
              summary.lowStockItems.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between rounded-xl border border-orange-100 bg-orange-50 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white text-orange-600 flex items-center justify-center">
                      <Package size={18} />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.sku}</p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-orange-700">
                    {formatNumber(product.stockQty)} units
                  </p>
                </div>
              ))
            )}
          </div>
        </SectionCard>

        <SectionCard
          title="Inventory Snapshot"
          subtitle="Quick totals from the current product catalog."
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Total Products</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {formatNumber(summary?.summary?.totalProducts || products.length)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Stock Units</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {formatNumber(summary?.summary?.stockUnits || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Estimated Margin Value</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {formatCurrency(
                  Number(summary?.summary?.stockRetailValue || 0) -
                    Number(summary?.summary?.stockCostValue || 0)
                )}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Search Results</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{formatNumber(products.length)}</p>
            </div>
          </div>
        </SectionCard>
      </div>
    </LayoutComponent>
  );
};

export default ProductManagementContent;
