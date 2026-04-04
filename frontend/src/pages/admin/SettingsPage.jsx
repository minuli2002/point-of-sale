import React, { useEffect, useState } from "react";
import { Plus, Trash2, X, Store, MapPin, Phone, Tag, Percent } from "lucide-react";
import { AdminLayout } from "./AdminDashboard";
import API from "../../api/axios";

const SettingsPage = () => {
  const [settings, setSettings] = useState(null);
  const [storeForm, setStoreForm] = useState({ storeName: "", location: "", contactNumber: "" });
  const [showDiscountForm, setShowDiscountForm] = useState(false);
  const [showTaxForm, setShowTaxForm] = useState(false);
  const [discountForm, setDiscountForm] = useState({ percentage: "", startDate: "", endDate: "" });
  const [taxForm, setTaxForm] = useState({ percentage: "", startDate: "", endDate: "" });
  const [storeMsg, setStoreMsg] = useState("");

  const fetchSettings = async () => {
    try {
      const { data } = await API.get("/settings");
      setSettings(data);
      setStoreForm({ storeName: data.storeName, location: data.location, contactNumber: data.contactNumber });
    } catch {}
  };
  useEffect(() => { fetchSettings(); }, []);

  const handleStoreUpdate = async (e) => {
    e.preventDefault();
    try { await API.put("/settings/store", storeForm); setStoreMsg("Store info updated!"); fetchSettings(); setTimeout(() => setStoreMsg(""), 3000); } catch {}
  };

  const handleAddDiscount = async (e) => {
    e.preventDefault();
    try { await API.post("/settings/discount", discountForm); setDiscountForm({ percentage: "", startDate: "", endDate: "" }); setShowDiscountForm(false); fetchSettings(); } catch {}
  };

  const handleDeleteDiscount = async (id) => {
    try { await API.delete(`/settings/discount/${id}`); fetchSettings(); } catch {}
  };

  const handleAddTax = async (e) => {
    e.preventDefault();
    try { await API.post("/settings/tax", taxForm); setTaxForm({ percentage: "", startDate: "", endDate: "" }); setShowTaxForm(false); fetchSettings(); } catch {}
  };

  const handleDeleteTax = async (id) => {
    try { await API.delete(`/settings/tax/${id}`); fetchSettings(); } catch {}
  };

  const fmt = (d) => d ? new Date(d).toLocaleDateString() : "";

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
          <p className="text-gray-500 mt-1">Manage store configuration</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => { setShowDiscountForm(true); setShowTaxForm(false); }}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-xl hover:bg-green-700 transition font-semibold shadow text-sm">
            <Tag size={16} /> Add Discount Coupon
          </button>
          <button onClick={() => { setShowTaxForm(true); setShowDiscountForm(false); }}
            className="flex items-center gap-2 bg-red-500 text-white px-4 py-2.5 rounded-xl hover:bg-red-600 transition font-semibold shadow text-sm">
            <Percent size={16} /> Add Tax Rate
          </button>
        </div>
      </div>

      {/* Store Info */}
      <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2"><Store size={20} className="text-teal-500" /> Store Information</h2>
        {storeMsg && <div className="mb-4 bg-green-50 border border-green-200 text-green-600 rounded-xl px-4 py-2 text-sm">{storeMsg}</div>}
        <form onSubmit={handleStoreUpdate} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: <Store size={16} />, label: "Store Name", key: "storeName" },
            { icon: <MapPin size={16} />, label: "Location", key: "location" },
            { icon: <Phone size={16} />, label: "Contact Number", key: "contactNumber" },
          ].map(({ icon, label, key }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">{icon} {label}</label>
              <input value={storeForm[key]} onChange={e => setStoreForm({ ...storeForm, [key]: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800" />
            </div>
          ))}
          <div className="md:col-span-3">
            <button type="submit" className="bg-teal-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-teal-700 transition">Save Changes</button>
          </div>
        </form>
      </div>

      {/* Discount Form */}
      {showDiscountForm && (
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 max-w-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Add Discount Coupon</h2>
            <button onClick={() => setShowDiscountForm(false)}><X size={20} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleAddDiscount} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount Percentage (%)</label>
              <input type="number" step="0.01" required value={discountForm.percentage} onChange={e => setDiscountForm({ ...discountForm, percentage: e.target.value })}
                placeholder="e.g. 10.5"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input type="date" required value={discountForm.startDate} onChange={e => setDiscountForm({ ...discountForm, startDate: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input type="date" required value={discountForm.endDate} onChange={e => setDiscountForm({ ...discountForm, endDate: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
            </div>
            <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition">Add Discount</button>
          </form>
        </div>
      )}

      {/* Tax Form */}
      {showTaxForm && (
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 max-w-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Add Tax Rate</h2>
            <button onClick={() => setShowTaxForm(false)}><X size={20} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleAddTax} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax Percentage (%)</label>
              <input type="number" step="0.01" required value={taxForm.percentage} onChange={e => setTaxForm({ ...taxForm, percentage: e.target.value })}
                placeholder="e.g. 15"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input type="date" required value={taxForm.startDate} onChange={e => setTaxForm({ ...taxForm, startDate: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input type="date" required value={taxForm.endDate} onChange={e => setTaxForm({ ...taxForm, endDate: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
            </div>
            <button type="submit" className="w-full bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition">Add Tax Rate</button>
          </form>
        </div>
      )}

      {/* Discount Cards */}
      {settings && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Discount Coupons</h2>
          {settings.discounts.length === 0 ? (
            <p className="text-gray-400 text-sm">No discount coupons added yet.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {settings.discounts.map(d => (
                <div key={d._id} className="relative bg-white rounded-xl p-4 text-center shadow-sm"
                  style={{ border: "3px double #16a34a" }}>
                  <button onClick={() => handleDeleteDiscount(d._id)}
                    className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition"><Trash2 size={14} /></button>
                  <div className="text-3xl font-bold text-green-600 mb-1">{d.percentage}%</div>
                  <div className="text-xs text-gray-500">{fmt(d.startDate)} – {fmt(d.endDate)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tax Cards */}
      {settings && (
        <div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">Tax Rates</h2>
          {settings.taxes.length === 0 ? (
            <p className="text-gray-400 text-sm">No tax rates added yet.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {settings.taxes.map(t => (
                <div key={t._id} className="relative bg-white rounded-xl p-4 text-center shadow-sm"
                  style={{ border: "3px double #dc2626" }}>
                  <button onClick={() => handleDeleteTax(t._id)}
                    className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition"><Trash2 size={14} /></button>
                  <div className="text-3xl font-bold text-red-600 mb-1">{t.percentage}%</div>
                  <div className="text-xs text-gray-500">{fmt(t.startDate)} – {fmt(t.endDate)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
};

export default SettingsPage;