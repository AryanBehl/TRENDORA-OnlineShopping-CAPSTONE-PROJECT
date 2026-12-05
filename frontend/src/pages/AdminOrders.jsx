
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  RefreshCw,
  Search,
  Eye,
  X,
  MapPin,
  UserRound,
  CalendarDays,
  IndianRupee
} from "lucide-react";

import API from "../services/api";
import "./AdminOrders.css";

const statuses = [
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled"
];

export default function AdminOrders({ onBack, showToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await API.get("/admin/orders");
      const data = response.data;

      const orderList = Array.isArray(data)
        ? data
        : data.orders || data.data || [];

      setOrders(orderList);
    } catch (error) {
      console.error("Admin orders loading failed:", error);
      showToast?.(
        error.response?.data?.message || "Unable to load orders.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getCustomerName = (order) => {
    return (
      order.user?.name ||
      order.user?.fullName ||
      order.shippingAddress?.fullName ||
      "Customer"
    );
  };

  const getCustomerEmail = (order) => {
    return order.user?.email || "Email unavailable";
  };

  const getOrderItems = (order) => {
    return order.orderItems || order.items || [];
  };

  const getItemProduct = (item) => {
    return item.product || item.productId || item;
  };

  const getOrderTotal = (order) => {
    return Number(
      order.totalAmount ??
      order.totalPrice ??
      order.total ??
      0
    );
  };

  const getOrderStatus = (order) => {
    return order.orderStatus || order.status || "Processing";
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (!orderId || !newStatus) return;

    try {
      setUpdatingId(orderId);

      await API.put(`/admin/orders/${orderId}/status`, {
        status: newStatus
      });

      setOrders((previous) =>
        previous.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: newStatus,
                status: newStatus
              }
            : order
        )
      );

      setSelectedOrder((previous) =>
        previous?._id === orderId
          ? {
              ...previous,
              orderStatus: newStatus,
              status: newStatus
            }
          : previous
      );

      showToast?.("Order status updated successfully!", "success");
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Unable to update order status.",
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const customer = getCustomerName(order).toLowerCase();
    const email = getCustomerEmail(order).toLowerCase();
    const orderId = (order._id || "").toLowerCase();
    const searchText = search.toLowerCase();

    const matchesSearch =
      customer.includes(searchText) ||
      email.includes(searchText) ||
      orderId.includes(searchText);

    const matchesStatus =
      statusFilter === "All" ||
      getOrderStatus(order) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = (status) => {
    return `adminOrderStatus status${status.replace(/\s+/g, "")}`;
  };

  return (
    <div className="adminOrdersPage">

      <div className="adminOrdersHeader">
        <div>
          <button className="adminOrdersBack" onClick={onBack}>
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <h1>Order Management</h1>
          <p>View customer orders and manage their status.</p>
        </div>

        <button
          className="adminOrdersRefresh"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh Orders
        </button>
      </div>

      <div className="adminOrderStats">
        <div className="adminOrderStat">
          <Package size={23} />
          <div>
            <strong>{orders.length}</strong>
            <span>Total Orders</span>
          </div>
        </div>

        <div className="adminOrderStat">
          <strong>
            {orders.filter((o) => getOrderStatus(o) === "Processing").length}
          </strong>
          <span>Processing</span>
        </div>

        <div className="adminOrderStat">
          <strong>
            {orders.filter((o) => getOrderStatus(o) === "Shipped").length}
          </strong>
          <span>Shipped</span>
        </div>

        <div className="adminOrderStat">
          <strong>
            {orders.filter((o) => getOrderStatus(o) === "Delivered").length}
          </strong>
          <span>Delivered</span>
        </div>
      </div>

      <div className="adminOrdersToolbar">
        <div className="adminOrdersSearch">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, email or order ID..."
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Orders</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="adminOrdersMessage">Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <div className="adminOrdersEmpty">
          <Package size={42} />
          <h3>No orders found</h3>
          <p>Orders will appear here when customers place them.</p>
        </div>
      ) : (
        <div className="adminOrdersTableWrapper">
          <table className="adminOrdersTable">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => {
                const status = getOrderStatus(order);

                return (
                  <tr key={order._id}>
                    <td className="adminOrderId">
                      #{(order._id || "").slice(-8).toUpperCase()}
                    </td>

                    <td>
                      <strong>{getCustomerName(order)}</strong>
                      <small>{getCustomerEmail(order)}</small>
                    </td>

                    <td>{formatDate(order.createdAt)}</td>

                    <td>
                      ₹{getOrderTotal(order).toLocaleString("en-IN")}
                    </td>

                    <td>
                      {order.paymentMethod || "COD"}
                    </td>

                    <td>
                      <span className={getStatusClass(status)}>
                        {status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="adminOrderViewButton"
                        onClick={() => setSelectedOrder(order)}
                        title="View order details"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div
          className="adminOrderModalOverlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="adminOrderModal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="adminOrderModalHeader">
              <div>
                <small>ORDER DETAILS</small>
                <h2>#{selectedOrder._id}</h2>
              </div>

              <button
                className="adminOrderClose"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={21} />
              </button>
            </div>

            <div className="adminOrderDetailGrid">
              <div>
                <UserRound size={18} />
                <span>Customer</span>
                <strong>{getCustomerName(selectedOrder)}</strong>
                <small>{getCustomerEmail(selectedOrder)}</small>
              </div>

              <div>
                <CalendarDays size={18} />
                <span>Order Date</span>
                <strong>{formatDate(selectedOrder.createdAt)}</strong>
              </div>

              <div>
                <IndianRupee size={18} />
                <span>Total Amount</span>
                <strong>
                  ₹{getOrderTotal(selectedOrder).toLocaleString("en-IN")}
                </strong>
              </div>

              <div>
                <Package size={18} />
                <span>Payment</span>
                <strong>{selectedOrder.paymentMethod || "COD"}</strong>
              </div>
            </div>

            <div className="adminOrderAddress">
              <h3>
                <MapPin size={18} />
                Delivery Address
              </h3>

              <p>
                {selectedOrder.shippingAddress?.fullName || getCustomerName(selectedOrder)}
              </p>

              <p>{selectedOrder.shippingAddress?.phone || "Phone unavailable"}</p>

              <p>
                {selectedOrder.shippingAddress?.addressLine || ""}
                {selectedOrder.shippingAddress?.city
                  ? `, ${selectedOrder.shippingAddress.city}`
                  : ""}
                {selectedOrder.shippingAddress?.state
                  ? `, ${selectedOrder.shippingAddress.state}`
                  : ""}
                {selectedOrder.shippingAddress?.pincode
                  ? ` - ${selectedOrder.shippingAddress.pincode}`
                  : ""}
              </p>
            </div>

            <div className="adminOrderItems">
              <h3>Ordered Products</h3>

              {getOrderItems(selectedOrder).map((item, index) => {
                const product = getItemProduct(item);

                return (
                  <div className="adminOrderItem" key={item._id || index}>
                    <div>
                      <strong>
                        {product?.name || item.name || "Product"}
                      </strong>
                      <small>
                        Quantity: {item.quantity || 1}
                      </small>
                    </div>

                    <b>
                      ₹{(
                        Number(item.price || product?.price || 0) *
                        Number(item.quantity || 1)
                      ).toLocaleString("en-IN")}
                    </b>
                  </div>
                );
              })}
            </div>

            <div className="adminOrderStatusEditor">
              <label>Update Order Status</label>

              <select
                value={getOrderStatus(selectedOrder)}
                disabled={updatingId === selectedOrder._id}
                onChange={(e) =>
                  handleStatusChange(selectedOrder._id, e.target.value)
                }
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              {updatingId === selectedOrder._id && (
                <small>Updating order status...</small>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
