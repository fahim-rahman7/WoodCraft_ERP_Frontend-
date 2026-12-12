import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';

// Guards
import { ProtectedRoute } from './ProtectedRoute';

// Module Pages
import { LoginPage } from '../modules/auth/pages/LoginPage';
import { RegisterPage } from '../modules/auth/pages/RegisterPage';
import { VerifyOtpPage } from '../modules/auth/pages/VerifyOtpPage';
import { DashboardPage } from '../modules/dashboard/pages/DashboardPage';
import { StocksPage } from '../modules/inventory/pages/StocksPage';
import ItemsPage from '../modules/inventory/pages/ItemsPage';
import CreateItemPage from '../modules/inventory/pages/CreateItemPage';
import ItemDetailsPage from '../modules/inventory/pages/ItemDetailsPage';
import { SalesPage } from '../modules/sales/pages/SalesPage';
import { SelectOrgPage } from '../modules/organization/pages/SelectOrgPage';

// Invitation Page (Module page)
import { AcceptInvitationPage } from '../pages/AcceptInvitationPage';
import { BillingPage } from '../modules/billing/pages/BillingPage';
// Common Error Pages
import { UnauthorizedPage } from '../pages/UnauthorizedPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ForgotPassword } from '../modules/auth/pages/forgetPassword';
import { ResetPasswordPage } from '../modules/auth/pages/ResetPasswordPage';
// -----procurement pages
import SuppliersPage from '../modules/procurement/suppliers/pages/SuppliersPage';
import AddSupplierPage from '../modules/procurement/suppliers/pages/AddSupplierPage';
import SupplierDetailsPage from '../modules/procurement/suppliers/pages/SupplierDetailsPage';
import PurchaseOrderPage from '../modules/procurement/purchaseOrder/pages/PurchaseOrderPage';
import CreatePurchaseOrderPage from '../modules/procurement/purchaseOrder/pages/CreatePurchaseOrderPage';
import PurchaseOrderDetailsPage from '../modules/procurement/purchaseOrder/pages/PurchaseOrderDetailsPage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public / Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
        <Route path='/forget-pass' element={<ForgotPassword/>}/>
        <Route path='/reset-password' element={<ResetPasswordPage/>}/>
      </Route>

      {/* Public Invitation Accept Route (Token diye access korbe, login thaka mandatory na) */}
      <Route path="/accept-invitation" element={<AcceptInvitationPage />} />

      {/* Workspace Selection Page (Requires Auth Token, but does not require an active org header) */}
      <Route element={<ProtectedRoute requireOrg={false} />}>
        <Route path="/select-org" element={<SelectOrgPage />} />
      </Route>

      {/* Protected ERP Routes (Requires Auth Token + Active Org) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          {/* ------suppliers (add supplier opens as a slide-over on top of the list) */}
          <Route path="/suppliers" element={<SuppliersPage />}>
            <Route path="add" element={<AddSupplierPage />} />
          </Route>
          <Route path="/suppliers/:supplierId" element={<SupplierDetailsPage />} />
          <Route path="/purchase-orders" element={<PurchaseOrderPage />} />
          <Route path="/purchase-orders/new" element={<CreatePurchaseOrderPage />} />
          <Route path="/purchase-orders/:purchaseOrderId" element={<PurchaseOrderDetailsPage />} />
          <Route path="/inventory" element={<StocksPage />} />
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/items/new" element={<CreateItemPage />} />
          <Route path="/items/:itemId" element={<ItemDetailsPage />} />
          {/* Billing & Subscription Route */}
          <Route path="/billing" element={<BillingPage />} />
          {/* Role-restricted Route (Aligned with Mongoose Enum: 'OWNER', 'MANAGER') */}
          <Route element={<ProtectedRoute allowedRoles={['OWNER', 'MANAGER']} />}>
            <Route path="/sales" element={<SalesPage />} />
          </Route>
        </Route>
      </Route>

      {/* Redirect Root to Dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Error Routes */}
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};