import React from "react";
import { Link } from "react-router-dom";
import { Users, UserCheck, Briefcase, CreditCard } from "lucide-react";
import { AdminLayout } from "./AdminDashboard";

const cards = [
  { label: "Customer Management", desc: "Manage registered customers", icon: <UserCheck size={32} />, path: "/admin/customers", color: "bg-teal-50 text-teal-600" },
  { label: "Admin Management", desc: "Manage system administrators", icon: <Users size={32} />, path: "/admin/admins", color: "bg-purple-50 text-purple-600" },
  { label: "Manage Cashiers", desc: "Manage cashier accounts", icon: <CreditCard size={32} />, path: "/admin/cashiers", color: "bg-blue-50 text-blue-600" },
  { label: "Product Managers", desc: "Manage product manager accounts", icon: <Briefcase size={32} />, path: "/admin/managers", color: "bg-orange-50 text-orange-600" },
];

const UserManagement = () => (
  <AdminLayout>
    <div className="mb-8">
      <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
      <p className="text-gray-500 mt-1">Select a category to manage users</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
      {cards.map((card, i) => (
        <Link key={i} to={card.path}
          className="bg-white rounded-2xl shadow-md p-8 flex items-center gap-5 hover:shadow-xl transition-all border border-gray-100 group">
          <div className={`w-16 h-16 rounded-2xl ${card.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}>
            {card.icon}
          </div>
          <div>
            <h3 className="font-bold text-gray-800 text-lg">{card.label}</h3>
            <p className="text-gray-500 text-sm mt-0.5">{card.desc}</p>
          </div>
        </Link>
      ))}
    </div>
  </AdminLayout>
);

export default UserManagement;