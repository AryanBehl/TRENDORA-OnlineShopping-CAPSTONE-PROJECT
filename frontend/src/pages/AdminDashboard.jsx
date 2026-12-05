
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  RefreshCw,
  ClipboardList
} from "lucide-react";

import API from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard({ onBack, onManageProducts, onManageOrders, showToast }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);

    try {
      const response = await API.get("/admin/dashboard");

      setDashboard(response.data.dashboard || response.data);
    } catch (error) {
      console.error("Dashboard loading failed:", error);

      showToast(
        error.response?.data?.message ||
          "Unable to load admin dashboard.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = [
    {
      title: "Total Products",
      value: dashboard?.totalProducts ?? dashboard?.productCount ?? 0,
      icon: <Package size={24} />,
      className: "adminStatPurple"
    },
    {
      title: "Total Orders",
      value: dashboard?.totalOrders ?? dashboard?.orderCount ?? 0,
      icon: <ShoppingBag size={24} />,
      className: "adminStatBlue"
    },
    {
      title: "Total Customers",
      value: dashboard?.totalUsers ?? dashboard?.totalCustomers ?? dashboard?.userCount ?? 0,
      icon: <Users size={24} />,
      className: "adminStatOrange"
    },
    {
      title: "Total Revenue",
      value: `₹${Number(
        dashboard?.totalRevenue ?? dashboard?.revenue ?? 0
      ).toLocaleString("en-IN")}`,
      icon: <IndianRupee size={24} />,
      className: "adminStatGreen"
    }
  ];

  const recentOrders =
    dashboard?.recentOrders ||
    dashboard?.latestOrders ||
    dashboard?.orders ||
    [];

  return (
    <main className="adminDashboardPage">
      <div className="adminDashboardTop">
        <button className="backButton" onClick={onBack}>
          <ArrowLeft size={18} />
          Back to Store
        </button>

        <button
          className="adminRefreshButton"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="adminDashboardHeading">
        <small>TRENDORA CONTROL PANEL</small>
        <h1>Admin Dashboard</h1>
        <p>Monitor your store and manage its operations.</p>
      </div>

      {loading ? (
        <p className="message">Loading dashboard...</p>
      ) : (
        <>
          <section className="adminStatsGrid">
            {stats.map((stat) => (
              <article className="adminStatCard" key={stat.title}>
                <div className={`adminStatIcon ${stat.className}`}>
                  {stat.icon}
                </div>

                <div>
                  <p>{stat.title}</p>
                  <h2>{stat.value}</h2>
                </div>
              </article>
            ))}
          </section>

          <section className="adminQuickActions">
            <h2>Manage Your Store</h2>

            <div className="adminActionGrid">
              <button
                className="adminActionCard"
                onClick={onManageProducts}
              >
                <Package size={27} />
                <span>
                  <b>Product Management</b>
                  <small>Add, edit and delete products</small>
                </span>
              </button>

              <button
                className="adminActionCard"
                onClick={onManageOrders}
              >
                <ClipboardList size={27} />
                <span>
                  <b>Order Management</b>
                  <small>View orders and update their status</small>
                </span>
              </button>
            </div>
          </section>

          <section className="adminRecentOrders">
            <h2>Recent Orders</h2>

            {recentOrders.length === 0 ? (
              <p className="adminEmptyState">
                No recent orders available.
              </p>
            ) : (
              <div className="adminTableWrapper">
                <table className="adminTable">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentOrders.slice(0, 8).map((order) => (
                      <tr key={order._id}>
                        <td>
                          #{String(order._id || "").slice(-7)}
                        </td>

                        <td>
                          {order.user?.name ||
                            order.shippingAddress?.fullName ||
                            order.customerName ||
                            "Customer"}
                        </td>

                        <td>
                          ₹{Number(
                            order.totalAmount || 0
                          ).toLocaleString("en-IN")}
                        </td>

                        <td>
                          {order.paymentMethod || "COD"}
                        </td>

                        <td>
                          <span
                            className={`adminStatus adminStatus${String(
                              order.orderStatus || "Processing"
                            ).replace(/\s/g, "")}`}
                          >
                            {order.orderStatus || "Processing"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default AdminDashboard;
