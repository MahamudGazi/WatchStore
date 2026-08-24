import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import AdminLayout from "../layouts/AdminLayout";

import Home from "../pages/Home";
import Products from "../pages/Products";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Wishlist from "../pages/Wishlist";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Checkout from "../pages/Checkout";
import Profile from "../pages/Profile";
import Orders from "../pages/Orders";
import OrderSuccess from "../pages/OrderSuccess";
import MyOrders from "../pages/MyOrders";
import OrderDetails from "../pages/OrderDetails";

import AdminOrders from "../pages/AdminOrders";
import AdminOrderDetails from "../pages/AdminOrderDetails";
import AdminDashboard from "../pages/AdminDashboard";
import AdminInventory from "../pages/AdminInventory";
import AdminReturns from "../pages/admin/AdminReturns";
import AdminRefunds from "../pages/admin/AdminRefunds";
import AdminProducts from "../pages/admin/AdminProducts";
import AdminCustomers from "../pages/admin/AdminCustomers";
import AdminSettings from "../pages/admin/AdminSettings";

import NotFound from "../pages/NotFound";


export default function AppRoutes() {

    return (
        <BrowserRouter>

            <Routes>

                {/* =========================
                    CUSTOMER ROUTES
                ========================== */}

                <Route path="/" element={<MainLayout />}>

                    <Route index element={<Home />} />

                    <Route
                        path="products"
                        element={<Products />}
                    />

                    <Route
                        path="products/:id"
                        element={<ProductDetails />}
                    />

                    <Route
                        path="products/:slug"
                        element={<ProductDetails />}
                    />

                    <Route
                        path="cart"
                        element={<Cart />}
                    />

                    <Route
                        path="wishlist"
                        element={<Wishlist />}
                    />

                    <Route
                        path="checkout"
                        element={<Checkout />}
                    />

                    <Route
                        path="login"
                        element={<Login />}
                    />

                    <Route
                        path="register"
                        element={<Register />}
                    />

                    <Route
                        path="profile"
                        element={<Profile />}
                    />

                    <Route
                        path="orders"
                        element={<Orders />}
                    />

                    <Route
                        path="orders/:id"
                        element={<OrderDetails />}
                    />

                    <Route
                        path="my-orders"
                        element={<MyOrders />}
                    />

                    <Route
                        path="order-success"
                        element={<OrderSuccess />}
                    />

                </Route>


                {/* =========================
                    ADMIN ROUTES
                ========================== */}

                <Route
                    path="/admin"
                    element={<AdminLayout />}
                >

                    <Route
                        path="dashboard"
                        element={<AdminDashboard />}
                    />

                    <Route
                        path="orders"
                        element={<AdminOrders />}
                    />

                    <Route
                        path="orders/:id"
                        element={<AdminOrderDetails />}

                    />

                    <Route
                        path="products"
                        element={<AdminProducts />}
                    />

                    <Route
                        path="customers"
                        element={<AdminCustomers />}
                    />

                    <Route
                        path="returns"
                        element={<AdminReturns />}
                    />

                    <Route
                        path="refunds"
                        element={<AdminRefunds />}
                    />

                    <Route
                        path="inventory"
                        element={<AdminInventory />}
                    />

                    <Route
                        path="settings"
                        element={<AdminSettings />}
                    />

                </Route>


                {/* =========================
                    404
                ========================== */}

                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Routes>

        </BrowserRouter>
    );
}