import React from "react";
import { AdminLayout } from "./AdminDashboard";
import ProductManagementContent from "../../components/inventory/ProductManagementContent";

const InventoryManagementPage = () => {
  return (
    <ProductManagementContent
      LayoutComponent={AdminLayout}
      pageTitle="Inventory Management"
      subtitle="Add products, update stock levels, track costs, and manage the catalog."
    />
  );
};

export default InventoryManagementPage;
