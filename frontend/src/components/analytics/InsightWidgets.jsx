import React from "react";

export const formatCurrency = (value) =>
  `LKR ${Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const formatNumber = (value) => Number(value || 0).toLocaleString();

export const formatCompactDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

export const MetricCard = ({ label, value, hint, tone = "teal" }) => {
  const tones = {
    teal: "from-teal-500 to-cyan-500",
    emerald: "from-emerald-500 to-green-500",
    orange: "from-orange-400 to-amber-500",
    rose: "from-rose-500 to-pink-500",
    indigo: "from-indigo-500 to-blue-500",
    slate: "from-slate-500 to-slate-700",
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      <div className={`h-1.5 bg-gradient-to-r ${tones[tone] || tones.teal}`} />
      <div className="p-5">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800 mt-2">{value}</p>
        {hint ? <p className="text-xs text-gray-400 mt-2">{hint}</p> : null}
      </div>
    </div>
  );
};

export const SectionCard = ({ title, subtitle, action, children }) => (
  <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">{title}</h2>
        {subtitle ? <p className="text-sm text-gray-500 mt-1">{subtitle}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
    {children}
  </div>
);

export const VerticalBarChart = ({ data = [] }) => {
  const maxValue = Math.max(
    ...data.map((item) => Math.max(Number(item.sales || 0), Number(item.profit || 0))),
    1
  );

  if (data.length === 0) {
    return <p className="text-sm text-gray-400">No chart data available.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[640px]">
        <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-teal-500" />
            Sales
          </span>
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400" />
            Profit
          </span>
        </div>

        <div className="h-64 flex items-end gap-3">
          {data.map((item) => {
            const salesHeight = `${Math.max((Number(item.sales || 0) / maxValue) * 100, 4)}%`;
            const profitHeight = `${Math.max((Number(item.profit || 0) / maxValue) * 100, 4)}%`;

            return (
              <div key={item.date || item.label} className="flex-1 min-w-[54px]">
                <div className="h-52 flex items-end justify-center gap-1">
                  <div
                    className="w-4 rounded-t-xl bg-teal-500"
                    style={{ height: salesHeight }}
                    title={`Sales: ${formatCurrency(item.sales)}`}
                  />
                  <div
                    className="w-4 rounded-t-xl bg-emerald-400"
                    style={{ height: profitHeight }}
                    title={`Profit: ${formatCurrency(item.profit)}`}
                  />
                </div>
                <div className="mt-3 text-center">
                  <p className="text-xs font-semibold text-gray-700">
                    {formatCompactDate(item.date || item.label)}
                  </p>
                  <p className="text-[11px] text-gray-400">{item.transactions || 0} txns</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const DonutChart = ({ cash = 0, card = 0 }) => {
  const total = Number(cash || 0) + Number(card || 0);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const cashLength = total > 0 ? (Number(cash || 0) / total) * circumference : 0;
  const cardLength = total > 0 ? (Number(card || 0) / total) * circumference : 0;

  return (
    <div className="flex flex-col md:flex-row items-center gap-6">
      <svg width="120" height="120" viewBox="0 0 120 120" className="shrink-0">
        <circle cx="60" cy="60" r={radius} stroke="#e5e7eb" strokeWidth="16" fill="none" />
        {cashLength > 0 ? (
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="#14b8a6"
            strokeWidth="16"
            fill="none"
            strokeDasharray={`${cashLength} ${circumference}`}
            strokeDashoffset={0}
            transform="rotate(-90 60 60)"
          />
        ) : null}
        {cardLength > 0 ? (
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="#60a5fa"
            strokeWidth="16"
            fill="none"
            strokeDasharray={`${cardLength} ${circumference}`}
            strokeDashoffset={-cashLength}
            transform="rotate(-90 60 60)"
          />
        ) : null}
        <text x="50%" y="48%" textAnchor="middle" className="fill-gray-400 text-[10px]">
          Total
        </text>
        <text x="50%" y="58%" textAnchor="middle" className="fill-gray-800 text-sm font-bold">
          {formatCurrency(total)}
        </text>
      </svg>

      <div className="space-y-3 w-full">
        <div className="flex items-center justify-between rounded-xl bg-teal-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-teal-500" />
            <span className="text-sm font-medium text-gray-700">Cash</span>
          </div>
          <span className="text-sm font-semibold text-gray-800">{formatCurrency(cash)}</span>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-blue-400" />
            <span className="text-sm font-medium text-gray-700">Card</span>
          </div>
          <span className="text-sm font-semibold text-gray-800">{formatCurrency(card)}</span>
        </div>
      </div>
    </div>
  );
};

export const RankedList = ({
  items = [],
  titleKey = "name",
  subtitleKey = "sku",
  valueKey = "revenue",
  valueFormatter = formatCurrency,
  progressKey,
  progressMax,
  emptyLabel = "No records available.",
}) => {
  const computedMax = progressMax || Math.max(...items.map((item) => Number(item[progressKey] || 0)), 1);

  if (items.length === 0) {
    return <p className="text-sm text-gray-400">{emptyLabel}</p>;
  }

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const progressValue = progressKey ? Number(item[progressKey] || 0) : 0;
        const width = progressKey ? `${Math.max((progressValue / computedMax) * 100, 8)}%` : "0%";

        return (
          <div key={item._id || `${item[titleKey]}-${item[subtitleKey]}`} className="space-y-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-800">{item[titleKey]}</p>
                <p className="text-xs text-gray-400">{item[subtitleKey] || "No secondary label"}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-800">{valueFormatter(item[valueKey])}</p>
                {progressKey ? (
                  <p className="text-xs text-gray-400">{formatNumber(progressValue)} units</p>
                ) : null}
              </div>
            </div>
            {progressKey ? (
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400" style={{ width }} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
