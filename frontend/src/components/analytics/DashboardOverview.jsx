import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Package, TriangleAlert } from "lucide-react";
import API from "../../api/axios";
import {
  DonutChart,
  MetricCard,
  RankedList,
  SectionCard,
  VerticalBarChart,
  formatCurrency,
  formatCompactDate,
  formatNumber,
} from "./InsightWidgets";

const DashboardOverview = ({ LayoutComponent, title, subtitle }) => {
  const [periodDays, setPeriodDays] = useState(7);
  const [dashboard, setDashboard] = useState(null);
  const [dailyReport, setDailyReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [{ data: dashboardData }, { data: todayData }] = await Promise.all([
        API.get("/sales/reports/dashboard", { params: { days: periodDays } }),
        API.get("/sales/reports/daily", { params: { date: today } }),
      ]);

      setDashboard(dashboardData);
      setDailyReport(todayData);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [periodDays, today]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const metricCards = [
    {
      label: `Sales (${periodDays} days)`,
      value: loading ? "..." : formatCurrency(dashboard?.salesSummary?.totalSalesAmount || 0),
      hint: `${formatNumber(dashboard?.salesSummary?.totalTransactions || 0)} transactions`,
      tone: "teal",
    },
    {
      label: `Profit (${periodDays} days)`,
      value: loading ? "..." : formatCurrency(dashboard?.salesSummary?.totalProfit || 0),
      hint: `${formatNumber(dashboard?.salesSummary?.totalUnitsSold || 0)} units sold`,
      tone: "emerald",
    },
    {
      label: "Today's Sales",
      value: loading ? "..." : formatCurrency(dailyReport?.totalSalesAmount || 0),
      hint: `${formatNumber(dailyReport?.totalTransactions || 0)} transactions today`,
      tone: "indigo",
    },
    {
      label: "Active Products",
      value: loading ? "..." : formatNumber(dashboard?.inventorySummary?.activeProducts || 0),
      hint: `${formatNumber(dashboard?.inventorySummary?.stockUnits || 0)} units in stock`,
      tone: "slate",
    },
    {
      label: "Low Stock",
      value: loading ? "..." : formatNumber(dashboard?.inventorySummary?.lowStockProducts || 0),
      hint: `${formatNumber(dashboard?.inventorySummary?.outOfStockProducts || 0)} out of stock`,
      tone: "orange",
    },
    {
      label: "Retail Stock Value",
      value: loading ? "..." : formatCurrency(dashboard?.inventorySummary?.stockRetailValue || 0),
      hint: `Cost value ${formatCurrency(dashboard?.inventorySummary?.stockCostValue || 0)}`,
      tone: "rose",
    },
  ];

  return (
    <LayoutComponent>
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
          <p className="text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className="inline-flex bg-white rounded-2xl p-1 shadow-sm border border-gray-100">
          {[7, 30].map((days) => (
            <button
              key={days}
              onClick={() => setPeriodDays(days)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                periodDays === days
                  ? "bg-teal-600 text-white"
                  : "text-gray-500 hover:text-teal-700"
              }`}
            >
              Last {days} days
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="mb-5 px-4 py-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-200">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
        {metricCards.map((card) => (
          <MetricCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="xl:col-span-2">
          <SectionCard
            title="Sales & Profit Trend"
            subtitle={`Performance for the last ${periodDays} days`}
          >
            <VerticalBarChart data={dashboard?.salesTrend || []} />
          </SectionCard>
        </div>
        <SectionCard title="Payment Split" subtitle="Cash vs card sales in the selected period">
          <DonutChart
            cash={dashboard?.salesSummary?.cashSales || 0}
            card={dashboard?.salesSummary?.cardSales || 0}
          />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <SectionCard
          title="Best Selling Products"
          subtitle="Top products ranked by units sold"
        >
          <RankedList
            items={dashboard?.topProducts || []}
            valueKey="revenue"
            progressKey="qtySold"
            valueFormatter={formatCurrency}
            emptyLabel="No product sales available in this period."
          />
        </SectionCard>

        <SectionCard
          title="Low Stock Alerts"
          subtitle="Products that need replenishment attention"
        >
          {(dashboard?.lowStockProducts || []).length === 0 ? (
            <p className="text-sm text-gray-400">Inventory looks healthy right now.</p>
          ) : (
            <div className="space-y-3">
              {dashboard.lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between rounded-xl border border-orange-100 bg-orange-50 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white text-orange-600 flex items-center justify-center">
                      {Number(product.stockQty) === 0 ? (
                        <TriangleAlert size={18} />
                      ) : (
                        <Package size={18} />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{product.name}</p>
                      <p className="text-xs text-gray-500">{product.sku}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-700">
                      {formatNumber(product.stockQty)} units
                    </p>
                    <p className="text-xs text-gray-500">{formatCurrency(product.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Recent Sales"
        subtitle="Latest completed transactions in the selected period"
      >
        {(dashboard?.recentSales || []).length === 0 ? (
          <p className="text-sm text-gray-400">No sales have been recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {dashboard.recentSales.map((sale) => (
              <div key={sale._id} className="rounded-2xl border border-gray-100 p-4 bg-gray-50">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-800">{sale.invoiceNo}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {sale.cashier?.name || "Cashier"} • {formatCompactDate(sale.createdAt)}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white text-xs font-semibold text-teal-700 capitalize">
                    {sale.paymentMethod}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="rounded-xl bg-white px-3 py-2">
                    <p className="text-xs text-gray-400">Sale Total</p>
                    <p className="font-semibold text-gray-800">{formatCurrency(sale.total)}</p>
                  </div>
                  <div className="rounded-xl bg-white px-3 py-2">
                    <p className="text-xs text-gray-400">Profit</p>
                    <p className="font-semibold text-emerald-600">
                      {formatCurrency(sale.grossProfit)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </LayoutComponent>
  );
};

export default DashboardOverview;
