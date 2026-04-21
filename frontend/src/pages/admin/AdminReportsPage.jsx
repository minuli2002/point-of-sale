import React from "react";
import { AdminLayout } from "./AdminDashboard";
import ReportsAnalyticsPage from "../../components/analytics/ReportsAnalyticsPage";

const AdminReportsPage = () => {
  return (
    <ReportsAnalyticsPage
      LayoutComponent={AdminLayout}
      title="Reports & Analytics"
      subtitle="Track total sales, profit, payment mix, and top products from one place."
    />
  );
};

export default AdminReportsPage;
