import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";

import ProtectedRoute from "./routes/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProductsPage from "./pages/ProductsPage";
import VendorsPage from "./pages/VendorsPage";
import CustomersPage from "./pages/CustomersPage";
import ContractsPage from "./pages/ContractsPage";
import TransactionsPage from "./pages/TransactionsPage";
import ReturnItemsPage from "./pages/ReturnItemsPage";

import { NotificationProvider } from "./context/NotificationContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <NotificationProvider>
        <Routes>
        {/* PUBLIC SITE */}
        <Route path="/" element={<LandingPage />} />
        
        {/* LOGIN */}
        <Route path="/login" element={<LoginPage />} />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        {/* PRODUCTS */}
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <ProductsPage />
            </ProtectedRoute>
          }
        />

        {/* VENDORS */}
        <Route
          path="/vendors"
          element={
            <ProtectedRoute>
              <VendorsPage />
            </ProtectedRoute>
          }
        />

        {/* CUSTOMERS */}
        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <CustomersPage />
            </ProtectedRoute>
          }
        />

        {/* CONTRACTS */}
        <Route
          path="/contracts"
          element={
            <ProtectedRoute>
              <ContractsPage />
            </ProtectedRoute>
          }
        />

        {/* TRANSACTIONS / POS */}
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <TransactionsPage />
            </ProtectedRoute>
          }
        />

        {/* RETURN ITEMS */}
        <Route
          path="/return-items"
          element={
            <ProtectedRoute>
              <ReturnItemsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
      </NotificationProvider>
    </BrowserRouter>
  </React.StrictMode>
);