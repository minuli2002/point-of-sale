import React, { useCallback, useEffect, useState } from "react";
import API from "../../api/axios";
import {
  DonutChart,
  MetricCard,
  RankedList,
  SectionCard,
  VerticalBarChart,
  formatCurrency,
  formatNumber,
} from "./InsightWidgets";

const ReportsAnalyticsPage = ({ LayoutComponent, title, subtitle }) => {
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().slice(0, 10));
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [periodDays, setPeriodDays] = useState(30);

  const [dailyReport, setDailyReport] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [sales, setSales] = useState([]);
  const [loadingSales, setLoadingSales] = useState(false);
  const [error, setError] = useState("");

  const fetchDailyReport = useCallback(async () => {
    const { data } = await API.get("/sales/reports/daily", { params: { date: dailyDate } });
    setDailyReport(data);
  }, [dailyDate]);

  const fetchMonthlyReport = useCallback(async () => {
    const { data } = await API.get("/sales/reports/monthly", { params: { month } });
    setMonthlyReport(data);
  }, [month]);

  const fetchDashboard = useCallback(async () => {
    const { data } = await API.get("/sales/reports/dashboard", { params: { days: periodDays } });
    setDashboard(data);
  }, [periodDays]);

  const fetchSales = useCallback(async () => {
    try {
      setLoadingSales(true);
      const params = {};
      if (startDate) params.startDate = `${startDate}T00:00:00.000`;
      if (endDate) params.endDate = `${endDate}T23:59:59.999`;
      if (paymentMethod) params.paymentMethod = paymentMethod;

      const { data } = await API.get("/sales", { params });
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sales");
    } finally {
      setLoadingSales(false);
    }
  }, [endDate, paymentMethod, startDate]);

  useEffect(() => {
    const loadAll = async () => {
      try {
        setError("");
        await Promise.all([fetchDailyReport(), fetchMonthlyReport(), fetchDashboard(), fetchSales()]);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load analytics");
      }
    };

    loadAll();
  }, [fetchDailyReport, fetchMonthlyReport, fetchDashboard, fetchSales]);

  const cards = [
    {
      label: "Daily Sales",
      value: formatCurrency(dailyReport?.totalSalesAmount || 0),
      hint: `${formatNumber(dailyReport?.totalTransactions || 0)} transactions`,
      tone: "teal",
    },
    {
      label: "Daily Profit",
      value: formatCurrency(dailyReport?.totalProfit || 0),
      hint: `${formatNumber(dailyReport?.totalUnitsSold || 0)} units sold`,
      tone: "emerald",
    },
    {
      label: "Monthly Sales",
      value: formatCurrency(monthlyReport?.totalSalesAmount || 0),
      hint: `${formatNumber(monthlyReport?.totalTransactions || 0)} transactions`,
      tone: "indigo",
    },
    {
      label: "Monthly Profit",
      value: formatCurrency(monthlyReport?.totalProfit || 0),
      hint: `Average bill ${formatCurrency(monthlyReport?.averageBillValue || 0)}`,
      tone: "rose",
    },
  ];

  return (
    <LayoutComponent>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
        <p className="text-gray-500 mt-1">{subtitle}</p>
      </div>

      {error ? (
        <div className="mb-5 px-4 py-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-200">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {cards.map((card) => (
          <MetricCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <SectionCard
          title="Daily Report"
          subtitle="Inspect sales performance for a single day"
          action={
            <input
              type="date"
              value={dailyDate}
              onChange={(event) => setDailyDate(event.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2.5"
            />
          }
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Cash Sales</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatCurrency(dailyReport?.cashSales || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Card Sales</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatCurrency(dailyReport?.cardSales || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Average Bill</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatCurrency(dailyReport?.averageBillValue || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Items Sold</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatNumber(dailyReport?.totalUnitsSold || 0)}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Monthly Report"
          subtitle="Track the overall month performance"
          action={
            <input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2.5"
            />
          }
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Cash Sales</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatCurrency(monthlyReport?.cashSales || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Card Sales</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatCurrency(monthlyReport?.cardSales || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Items Sold</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatNumber(monthlyReport?.totalUnitsSold || 0)}
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Average Bill</p>
              <p className="text-xl font-bold text-gray-800 mt-1">
                {formatCurrency(monthlyReport?.averageBillValue || 0)}
              </p>
            </div>
          </div>
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2">
          <SectionCard
            title="Sales Trend"
            subtitle={`Sales and profit over the last ${periodDays} days`}
            action={
              <div className="inline-flex bg-gray-100 rounded-xl p-1">
                {[7, 30].map((days) => (
                  <button
                    key={days}
                    onClick={() => setPeriodDays(days)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${
                      periodDays === days
                        ? "bg-white text-teal-700 shadow-sm"
                        : "text-gray-500 hover:text-teal-700"
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            }
          >
            <VerticalBarChart data={dashboard?.salesTrend || []} />
          </SectionCard>
        </div>

        <SectionCard title="Payment Breakdown" subtitle="Selected period payment mix">
          <DonutChart
            cash={dashboard?.salesSummary?.cashSales || 0}
            card={dashboard?.salesSummary?.cardSales || 0}
          />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <SectionCard title="Top Products" subtitle="Highest selling products in the selected period">
          <RankedList
            items={dashboard?.topProducts || []}
            valueKey="grossProfit"
            progressKey="qtySold"
            valueFormatter={formatCurrency}
            emptyLabel="No product sales available yet."
          />
        </SectionCard>

        <SectionCard title="Sales Records" subtitle="Filter and review completed sales">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2.5"
            />
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2.5"
            />
            <select
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2.5 bg-white"
            >
              <option value="">All payment methods</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
            </select>
            <button
              onClick={fetchSales}
              className="bg-teal-600 text-white rounded-xl px-4 py-2.5 font-semibold hover:bg-teal-700"
            >
              Apply Filters
            </button>
          </div>

          <div className="overflow-auto max-h-[520px]">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-teal-50 text-teal-700 sticky top-0">
                <tr>
                  {[
                    "Invoice",
                    "Cashier",
                    "Items",
                    "Method",
                    "Subtotal",
                    "Tax",
                    "Total",
                    "Profit",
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
                    <td colSpan={9} className="text-center py-8 text-gray-400">
                      Loading sales...
                    </td>
                  </tr>
                ) : sales.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-8 text-gray-400">
                      No sales found.
                    </td>
                  </tr>
                ) : (
                  sales.map((sale) => (
                    <tr key={sale._id} className="border-t border-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{sale.invoiceNo}</td>
                      <td className="px-4 py-3 text-gray-600">{sale.cashier?.name || "-"}</td>
                      <td className="px-4 py-3 text-gray-600">
                        {formatNumber(
                          (sale.items || []).reduce(
                            (sum, item) => sum + Number(item.qty || 0),
                            0
                          )
                        )}
                      </td>
                      <td className="px-4 py-3 capitalize text-gray-600">{sale.paymentMethod}</td>
                      <td className="px-4 py-3 text-gray-600">{formatCurrency(sale.subtotal)}</td>
                      <td className="px-4 py-3 text-gray-600">{formatCurrency(sale.taxAmount)}</td>
                      <td className="px-4 py-3 font-semibold text-teal-700">
                        {formatCurrency(sale.total)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-600">
                        {formatCurrency(sale.grossProfit)}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(sale.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </LayoutComponent>
  );
};

export default ReportsAnalyticsPage;
