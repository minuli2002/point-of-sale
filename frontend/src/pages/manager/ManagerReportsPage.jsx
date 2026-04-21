import React from "react";
import { ManagerLayout } from "./ManagerDashboard";
import ReportsAnalyticsPage from "../../components/analytics/ReportsAnalyticsPage";

const ManagerReportsPage = () => {
  return (
    <ReportsAnalyticsPage
      LayoutComponent={ManagerLayout}
      title="Sales & Reports"
      subtitle="Monitor sales, profit, payment trends, and transaction history in real time."
    />
  );
};

export default ManagerReportsPage;
