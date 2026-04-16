import React, { useCallback, useEffect, useState } from "react";
import { AdminLayout } from "./AdminDashboard";
import API from "../../api/axios";

const AdminReportsPage = () => {
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [dailyReport, setDailyReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [sales, setSales] = useState([]);
  const [loadingSales, setLoadingSales] = useState(false);
  const [error, setError] = useState("");

  const fetchDailyReport = useCallback(async () => {
    try {
      const { data } = await API.get("/sales/reports/daily", { params: { date: dailyDate } });
      setDailyReport(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load daily report");
    }
  }, [dailyDate]);

  const fetchMonthlyReport = useCallback(async () => {
    try {
      const { data } = await API.get("/sales/reports/monthly", { params: { month } });
      setMonthlyReport(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load monthly report");
    }
  }, [month]);

  const fetchSales = useCallback(async () => {
    try {
      setLoadingSales(true);
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const { data } = await API.get("/sales", { params });
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sales");
    } finally {
      setLoadingSales(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchDailyReport();
    fetchMonthlyReport();
    fetchSales();
  }, [fetchDailyReport, fetchMonthlyReport, fetchSales]);

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Reports & Analytics</h1>
        <p className="text-gray-500 mt-1">Daily and monthly sales insights</p>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Daily Report</h2>
          <div className="flex items-end gap-3 mb-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-600 mb-1">Date</label>
              <input
                type="date"
                value={dailyDate}
                onChange={(e) => setDailyDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5"
              />
            </div>
            <button
              onClick={fetchDailyReport}
              className="bg-teal-600 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-teal-700"
            >
              Load
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-500">Total Sales</p>
              <p className="text-lg font-bold text-gray-800">
                LKR {Number(dailyReport?.totalSalesAmount || 0).toFixed(2)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-500">Transactions</p>
              <p className="text-lg font-bold text-gray-800">{dailyReport?.totalTransactions || 0}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-500">Cash Sales</p>
              <p className="text-lg font-bold text-gray-800">
                LKR {Number(dailyReport?.cashSales || 0).toFixed(2)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-500">Card Sales</p>
              <p className="text-lg font-bold text-gray-800">
                LKR {Number(dailyReport?.cardSales || 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Monthly Report</h2>
          <div className="flex items-end gap-3 mb-4">
            <div className="flex-1">
              <label className="block text-sm text-gray-600 mb-1">Month</label>
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5"
              />
            </div>
            <button
              onClick={fetchMonthlyReport}
              className="bg-teal-600 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-teal-700"
            >
              Load
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 text-sm">
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-500">Total Sales</p>
              <p className="text-lg font-bold text-gray-800">
                LKR {Number(monthlyReport?.totalSalesAmount || 0).toFixed(2)}
              </p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-500">Transactions</p>
              <p className="text-lg font-bold text-gray-800">{monthlyReport?.totalTransactions || 0}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-gray-500">Average Bill Value</p>
              <p className="text-lg font-bold text-gray-800">
                LKR {Number(monthlyReport?.averageBillValue || 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-6">
        <div className="flex flex-col md:flex-row md:items-end gap-4 md:justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Sales Records</h2>
            <p className="text-gray-500 text-sm">Filter by date range</p>
          </div>
          <div className="flex items-end gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border border-gray-200 rounded-xl px-3 py-2"
              />
            </div>
            <button
              onClick={fetchSales}
              className="bg-teal-600 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-teal-700"
            >
              Apply
            </button>
          </div>
        </div>

        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead className="bg-teal-50 text-teal-700">
              <tr>
                {[
                  "Invoice",
                  "Cashier",
                  "Method",
                  "Subtotal",
                  "Discount",
                  "Tax",
                  "Total",
                  "Date",
                ].map((heading) => (
                  <th key={heading} className="text-left px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loadingSales ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-400">
                    Loading sales...
                  </td>
                </tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-gray-400">
                    No sales found
                  </td>
                </tr>
              ) : (
                sales.map((sale) => (
                  <tr key={sale._id} className="border-t border-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{sale.invoiceNo}</td>
                    <td className="px-4 py-3 text-gray-600">{sale.cashier?.name || "-"}</td>
                    <td className="px-4 py-3 capitalize text-gray-600">{sale.paymentMethod}</td>
                    <td className="px-4 py-3 text-gray-600">LKR {Number(sale.subtotal).toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-600">LKR {Number(sale.discountAmount).toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-600">LKR {Number(sale.taxAmount).toFixed(2)}</td>
                    <td className="px-4 py-3 font-semibold text-teal-700">LKR {Number(sale.total).toFixed(2)}</td>
                    <td className="px-4 py-3 text-gray-500">{new Date(sale.createdAt).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminReportsPage;
