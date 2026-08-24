import { useEffect, useState } from "react";
import {
  Bell,
  ShoppingBag,
  Package,
  Users,
  DollarSign,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getDashboardStats, getRecentOrders, } from "../api/admin";

// import AdminSidebar from "../components/AdminSidebar";

export default function AdminDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] =
    useState(false);

  const [statsData, setStatsData] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const stats = [
    {
      title: "Total Orders",
      value: statsData?.total_orders ?? 0,
      icon: ShoppingBag,
      color: "bg-blue-500",
      link: "/admin/orders",
    },
    {
      title: "Pending Orders",
      value: statsData?.pending_orders ?? 0,
      icon: Bell,
      color: "bg-yellow-500",
      link: "/admin/orders",
    },
    {
      title: "Delivered Orders",
      value: statsData?.delivered_orders ?? 0,
      icon: Package,
      color: "bg-green-500",
      link: "/admin/orders",
    },
    {
      title: "Products",
      value: statsData?.total_products ?? 0,
      icon: Package,
      color: "bg-purple-500",
      link: "/admin/products",
    },
    {
      title: "Customers",
      value: statsData?.total_customers ?? 0,
      icon: Users,
      color: "bg-pink-500",
      link: "/admin/customers",
    },
    {
      title: "Revenue",
      value: `৳ ${Number(
        statsData?.revenue ?? 0
      ).toLocaleString()}`,
      icon: DollarSign,
      color: "bg-black",
      link: "/admin/orders",
    },
  ];
  const quickActions = [
    {
      title: "Orders",
      description: "Manage customer orders",
      link: "/admin/orders",
      color: "bg-blue-500",
    },
    {
      title: "Returns",
      description: "Manage returned products",
      link: "/admin/returns",
      color: "bg-yellow-500",
    },
    {
      title: "Refunds",
      description: "Manage customer refunds",
      link: "/admin/refunds",
      color: "bg-purple-500",
    },
    {
      title: "Inventory",
      description: "Manage product stock",
      link: "/admin/inventory",
      color: "bg-green-500",
    },
  ];

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);

        const [stats, orders] = await Promise.all([
          getDashboardStats(),
          getRecentOrders(),
        ]);

        console.log("DASHBOARD STATS:", stats);
        console.log("RECENT ORDERS:", orders);

        setStatsData(stats?.data || stats);
        setRecentOrders(
          orders?.data ||
          orders?.results ||
          orders ||
          []
        );

      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          err.response?.data?.message ||
          "Failed to load dashboard data."
        );

      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* ================= SIDEBAR ================= */}
      {/* 
      <AdminSidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      /> */}

      {/* ================= MAIN ================= */}

      <div className="min-h-screen lg:ml-64">



        {/* ================= CONTENT ================= */}

        <main className="px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

          {/* Page Header */}

          <div className="mb-6 sm:mb-8">
            <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              Dashboard
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Overview of your WatchStore business.
            </p>
          </div>

          {/* ================= STATS ================= */}

          <div
            className="
              grid
              grid-cols-1
              gap-4

              sm:grid-cols-2
              sm:gap-5

              xl:grid-cols-3
            "
          >
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <Link
                  key={stat.title}
                  to={stat.link}
                  className={`
                    ${stat.color}
                    group
                    rounded-2xl
                    p-5
                    text-white
                    shadow-md
                    transition-all
                    duration-300
                    hover:-translate-y-1
                    hover:shadow-xl

                    sm:p-6
                  `}
                >
                  <div className="flex items-start justify-between">

                    <div>
                      <p className="text-sm font-medium text-white/80 sm:text-base">
                        {stat.title}
                      </p>

                      <h3
                        className="
                          mt-3
                          text-3xl
                          font-bold

                          sm:text-4xl
                        "
                      >
                        {stat.value}
                      </h3>
                    </div>

                    <div
                      className="
                        rounded-xl
                        bg-white/20
                        p-3
                        backdrop-blur
                      "
                    >
                      <Icon size={24} />
                    </div>
                  </div>

                  <div
                    className="
                      mt-5
                      flex
                      items-center
                      justify-between
                      text-xs
                      text-white/70
                    "
                  >
                    <span>
                      View details
                    </span>

                    <ArrowRight
                      size={16}
                      className="
                        transition-transform
                        group-hover:translate-x-1
                      "
                    />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* ================= QUICK ACTIONS ================= */}

          <section
            className="
              mt-8
              rounded-2xl
              bg-white
              p-5
              shadow-sm

              sm:p-6
              lg:mt-10
            "
          >
            <div
              className="
                mb-5
                flex
                flex-col
                gap-2

                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div>
                <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                  Quick Actions
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Quickly manage your store.
                </p>
              </div>
            </div>

            <div
              className="
                grid
                grid-cols-1
                gap-4

                sm:grid-cols-2

                xl:grid-cols-4
              "
            >
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  to={action.link}
                  className={`
                    ${action.color}
                    group
                    rounded-xl
                    p-5
                    text-white
                    transition
                    duration-300
                    hover:-translate-y-1
                    hover:shadow-lg
                  `}
                >
                  <div className="flex items-center justify-between">

                    <div>
                      <h3 className="font-bold">
                        {action.title}
                      </h3>

                      <p className="mt-1 text-xs text-white/80">
                        {action.description}
                      </p>
                    </div>

                    <ArrowRight
                      size={20}
                      className="
                        transition-transform
                        group-hover:translate-x-1
                      "
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* ================= RECENT ORDERS ================= */}

          <section
            className="
              mt-8
              overflow-hidden
              rounded-2xl
              bg-white
              shadow-sm

              lg:mt-10
            "
          >
            <div
              className="
                flex
                flex-col
                gap-3
                border-b
                px-5
                py-5

                sm:flex-row
                sm:items-center
                sm:justify-between
                sm:px-6
              "
            >
              <div>
                <h2 className="text-xl font-bold">
                  Recent Orders
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Latest customer orders.
                </p>
              </div>

              <Link
                to="/admin/orders"
                className="
                  inline-flex
                  w-fit
                  items-center
                  gap-2
                  rounded-lg
                  bg-black
                  px-4
                  py-2
                  text-sm
                  font-semibold
                  text-white
                  transition
                  hover:bg-gray-800
                "
              >
                View All
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Mobile-friendly table */}

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px]">

                <thead>
                  <tr className="bg-gray-50 text-left text-sm text-gray-500">
                    <th className="px-5 py-4">
                      Order
                    </th>

                    <th className="px-5 py-4">
                      Customer
                    </th>

                    <th className="px-5 py-4">
                      Amount
                    </th>

                    <th className="px-5 py-4">
                      Status
                    </th>

                    <th className="px-5 py-4">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-5 py-8 text-center text-gray-500"
                      >
                        No recent orders found.
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="text-sm"
                      >
                        <td className="px-5 py-4 font-medium">
                          #{order.order_number}
                        </td>

                        <td className="px-5 py-4">
                          {order.customer?.username ||
                            order.customer?.email ||
                            "Customer"}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          ৳{" "}
                          {Number(
                            order.grand_total || 0
                          ).toLocaleString()}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold

              ${order.status === "Delivered"
                                ? "bg-green-100 text-green-700"
                                : order.status === "Pending"
                                  ? "bg-yellow-100 text-yellow-700"
                                  : order.status === "Cancelled"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-blue-100 text-blue-700"
                              }
            `}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-gray-500">
                          {order.created_at
                            ? new Date(
                              order.created_at
                            ).toLocaleDateString()
                            : "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}