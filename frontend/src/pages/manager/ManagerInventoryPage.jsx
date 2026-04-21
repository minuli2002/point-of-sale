import React from "react";
import { ManagerLayout } from "./ManagerDashboard";
import ProductManagementContent from "../../components/inventory/ProductManagementContent";

const ManagerInventoryPage = () => {
  return (
    <ProductManagementContent
      LayoutComponent={ManagerLayout}
      pageTitle="Inventory Management"
      subtitle="Create products, edit catalog data, and control stock quantities without leaving the manager panel."
    />
  );
};

export default ManagerInventoryPage;
