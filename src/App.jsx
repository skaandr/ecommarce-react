import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout.jsx'
import HomePage from './pages/HomePage.jsx'
import ProductsPage from './pages/products/ProductsPage.jsx'
import ProductDetailsPage from './pages/products/ProductDetailsPage.jsx'
import CategoriesPage from './pages/categories/CategoriesPage.jsx'
import CategoryDetailsPage from './pages/categories/CategoryDetailsPage.jsx'
import SubcategoriesPage from './pages/categories/SubcategoriesPage.jsx'
import SubcategoryDetailsPage from './pages/categories/SubcategoryDetailsPage.jsx'
import BrandsPage from './pages/brands/BrandsPage.jsx'
import BrandDetailsPage from './pages/brands/BrandDetailsPage.jsx'
import CartPage from './pages/cart/CartPage.jsx'
import WishlistPage from './pages/wishlist/WishlistPage.jsx'
import CheckoutPage from './pages/checkout/CheckoutPage.jsx'
import OrdersPage from './pages/orders/OrdersPage.jsx'
import OrderDetailsPage from './pages/orders/OrderDetailsPage.jsx'
import ProfilePage from './pages/profile/ProfilePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import { LoginPage, RegisterPage, ForgotPasswordPage, ChangePasswordPage } from './pages/auth/AuthPages.jsx'
import { ProtectedRoute, GuestRoute } from './components/routing/RouteGuards.jsx'

export default function App() {
  return <Routes><Route element={<MainLayout />}>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
    <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
    <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
    <Route path="/reset-password" element={<Navigate to="/forgot-password" replace />} />
    <Route path="/allorders" element={<Navigate to="/orders" replace />} />
    <Route path="/change-password" element={<ProtectedRoute><ChangePasswordPage /></ProtectedRoute>} />
    <Route path="/products" element={<ProductsPage />} />
    <Route path="/products/:id" element={<ProductDetailsPage />} />
    <Route path="/categories" element={<CategoriesPage />} />
    <Route path="/categories/:id" element={<CategoryDetailsPage />} />
    <Route path="/subcategories" element={<SubcategoriesPage />} />
    <Route path="/subcategories/:id" element={<SubcategoryDetailsPage />} />
    <Route path="/brands" element={<BrandsPage />} />
    <Route path="/brands/:id" element={<BrandDetailsPage />} />
    <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
    <Route path="/wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
    <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
    <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
    <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailsPage /></ProtectedRoute>} />
    <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
    <Route path="*" element={<NotFoundPage />} />
  </Route></Routes>
}
