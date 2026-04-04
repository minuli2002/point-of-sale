import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { AdminLayout } from "./AdminDashboard";
import API from "../../api/axios";

const ManagerManagement = () => {
  const [managers, setManagers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: "", managerId: "", designation: "", email: "", password: "" });
  const [resetPass, setResetPass] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetch = async () => {
    try { const { data } = await API.get("/users/manager"); setManagers(data); } catch {}
  };
  useEffect(() => { fetch(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault(); setError(""); setSuccess("");
    try {
      await API.post("/users", { ...form, role: "manager" });
      setSuccess("Manager added."); setShowForm(false);
      setForm({ name: "", managerId: "", designation: "", email: "", password: "" }); fetch();
    } catch (err) { setError(err.response?.data?.message || "Error"); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault(); setError(""); setSuccess("");
    const payload = { name: editUser.name, designation: editUser.designation, email: editUser.email };
    if (resetPass) payload.password = resetPass;
    try {
      await API.put(`/users/${editUser._id}`, payload);
      setSuccess("Manager updated."); setEditUser(null); setResetPass(""); fetch();
    } catch (err) { setError(err.response?.data?.message || "Error"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this manager?")) return;
    try { await API.delete(`/users/${id}`); fetch(); } catch {}
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Manager Management</h1>
          <p className="text-gray-500 mt-1">{managers.length} product managers</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditUser(null); setError(""); setSuccess(""); }}
          className="flex items-center gap-2 bg-teal-600 text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 transition font-semibold shadow">
          <Plus size={18} /> Add a Product Manager
        </button>
      </div>

      {(error || success) && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm ${error ? "bg-red-50 text-red-600 border border-red-200" : "bg-green-50 text-green-600 border border-green-200"}`}>
          {error || success}
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 max-w-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Add Product Manager</h2>
            <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleCreate} className="space-y-4">
            {[["Name", "name", "text"], ["Manager ID", "managerId", "text"], ["Designation", "designation", "text"], ["Email", "email", "email"]].map(([label, key, type]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input type={type} required value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <input disabled value="manager" className="w-full border bg-gray-50 rounded-xl px-4 py-2.5 text-gray-500" />
            </div>
            <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition">Add Manager</button>
          </form>
        </div>
      )}

      {editUser && (
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 max-w-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Edit Manager</h2>
            <button onClick={() => setEditUser(null)}><X size={20} className="text-gray-400" /></button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            {[["Name", "name", "text"], ["Designation", "designation", "text"], ["Email", "email", "email"]].map(([label, key, type]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input type={type} required value={editUser[key] || ""} onChange={e => setEditUser({ ...editUser, [key]: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reset Password (optional)</label>
              <input type="password" value={resetPass} onChange={e => setResetPass(e.target.value)} placeholder="Leave blank to keep current"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-400" />
            </div>
            <button type="submit" className="w-full bg-teal-600 text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition">Update Manager</button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-teal-50 text-teal-700 text-sm">
            <tr>{["Name", "Manager ID", "Designation", "Email", "Actions"].map(h => <th key={h} className="text-left px-6 py-4 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {managers.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-12 text-gray-400">No managers found</td></tr>
            ) : managers.map(m => (
              <tr key={m._id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{m.name}</td>
                <td className="px-6 py-4 text-gray-600">{m.managerId}</td>
                <td className="px-6 py-4 text-gray-600">{m.designation}</td>
                <td className="px-6 py-4 text-gray-600">{m.email}</td>
                <td className="px-6 py-4 flex gap-3">
                  <button onClick={() => { setEditUser(m); setResetPass(""); setShowForm(false); }} className="text-teal-500 hover:text-teal-700"><Pencil size={18} /></button>
                  <button onClick={() => handleDelete(m._id)} className="text-red-400 hover:text-red-600"><Trash2 size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default ManagerManagement;