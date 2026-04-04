import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { AdminLayout } from "./AdminDashboard";
import API from "../../api/axios";

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [resetPass, setResetPass] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCustomers = async () => {
    try {
      const { data } = await API.get("/users/customer");
      setCustomers(data);
    } catch {}
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    try {
      await API.post("/users", { ...form, role: "customer" });
      setSuccess("Customer created successfully.");
      setShowForm(false);
      setForm({ name: "", phone: "", email: "", password: "" });
      fetchCustomers();
    } catch (err) { setError(err.response?.data?.message || "Error creating customer"); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    const payload = { name: editUser.name, email: editUser.email, phone: editUser.phone };
    if (resetPass) payload.password = resetPass;
    try {
      await API.put(`/users/${editUser._id}`, payload);
      setSuccess("Customer updated.");
      setEditUser(null); setResetPass("");
      fetchCustomers();
    } catch (err) { setError(err.response?.data?.message || "Error updating"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    try { await API.delete(`/users/${id}`); fetchCustomers(); } catch {}
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Customer Management</h1>
          <p className="text-gray-500 mt-1">{customers.length} registered customers</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditUser(null); setError(""); setSuccess(""); }}
          className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition font-semibold shadow">
          <Plus size={18} /> Add Customer
        </button>
      </div>

      {(error || success) && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm ${error ? "bg-red-50 text-red-600 border border-red-200" : "bg-green-50 text-green-600 border border-green-200"}`}>
          {error || success}
        </div>
      )}

      {/* Add Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 max-w-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Add New Customer</h2>
            <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            {[["Name", "name", "text"], ["Phone", "phone", "tel"], ["Email", "email", "email"]].map(([label, key, type]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input type={type} required value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <input disabled value="customer" className="w-full border border-gray-100 bg-gray-50 rounded-xl px-4 py-2.5 text-gray-500" />
            </div>
            <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition">Create Account</button>
          </form>
        </div>
      )}

      {/* Edit Form */}
      {editUser && (
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 max-w-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Edit Customer</h2>
            <button onClick={() => setEditUser(null)}><X size={20} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            {[["Name", "name", "text"], ["Phone", "phone", "tel"], ["Email", "email", "email"]].map(([label, key, type]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input type={type} required value={editUser[key] || ""} onChange={e => setEditUser({ ...editUser, [key]: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reset Password (optional)</label>
              <input type="password" value={resetPass} onChange={e => setResetPass(e.target.value)} placeholder="Leave blank to keep current"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400 text-gray-800" />
            </div>
            <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition">Update Customer</button>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-teal-50 text-teal-700 text-sm">
            <tr>{["Name", "Phone", "Email", "Actions"].map(h => (
              <th key={h} className="text-left px-6 py-4 font-semibold">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-12 text-gray-400">No customers found</td></tr>
            ) : customers.map(c => (
              <tr key={c._id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{c.name}</td>
                <td className="px-6 py-4 text-gray-600">{c.phone}</td>
                <td className="px-6 py-4 text-gray-600">{c.email}</td>
                <td className="px-6 py-4 flex gap-3">
                  <button onClick={() => { setEditUser(c); setResetPass(""); setShowForm(false); }}
                    className="text-teal-500 hover:text-teal-700 transition"><Pencil size={18} /></button>
                  <button onClick={() => handleDelete(c._id)} className="text-red-400 hover:text-red-600 transition"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default CustomerManagement;