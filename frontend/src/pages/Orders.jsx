
import { useEffect, useState } from "react";
import { ArrowLeft, Package, XCircle, RefreshCw } from "lucide-react";
import API from "../services/api";

function Orders({ onBack, showToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyOrder, setBusyOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      const response = await API.get("/orders/myorders");
      setOrders(response.data.orders || []);
    } catch (error) {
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

  const handleCancelOrder = async (orderId) => {
    setBusyOrder(orderId);

    try {
      const response = await API.put(`/orders/cancel/${orderId}`);

      showToast?.(
        response.data.message || "Order cancelled successfully.",
        "success"
      );

      await fetchOrders();
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Unable to cancel order.",
        "error"
      );
    } finally {
      setBusyOrder(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase() || "processing";
  };

  return (
    <main className="ordersPage">
      <button className="backButton" onClick={onBack}>
        <ArrowLeft size={18} /> Back to Shopping
      </button>

      <div className="ordersHeading">
        <small>YOUR ACCOUNT</small>
        <h1>My Orders</h1>
        <p>Track and manage your Trendora purchases.</p>
      </div>

      {loading ? (
        <p className="message">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="emptyOrders">
          <Package size={55} />
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
          <button onClick={onBack}>Start Shopping</button>
        </div>
      ) : (
        <div className="ordersList">
          {orders.map((order) => (
            <article className="orderCard" key={order._id}>
              <div className="orderCardHeader">
                <div>
                  <small>ORDER ID</small>
                  <h3>#{order._id.slice(-8).toUpperCase()}</h3>
                  <p>Placed on {formatDate(order.createdAt)}</p>
                </div>

                <span className={`orderStatus ${getStatusClass(order.orderStatus)}`}>
                  {order.orderStatus}
                </span>
              </div>

              <div className="orderItems">
                {order.items.map((item, index) => (
                  <div className="orderProduct" key={`${order._id}-${index}`}>
                    <img
                      src={item.image || item.product?.image || "https://placehold.co/100x100?text=Product"}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://placehold.co/100x100?text=Product";
                      }}
                    />

                    <div>
                      <h4>{item.name || item.product?.name || "Product"}</h4>
                      <p>Quantity: {item.quantity}</p>
                      <p>Price: ₹{Number(item.price).toLocaleString("en-IN")}</p>
                    </div>

                    <b>
                      ₹{(
                        Number(item.price) * Number(item.quantity)
                      ).toLocaleString("en-IN")}
                    </b>
                  </div>
                ))}
              </div>

              <div className="orderCardFooter">
                <div className="orderInfo">
                  <p>
                    <b>Payment:</b> Cash on Delivery
                  </p>
                  <p>
                    <b>Total:</b> ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                  </p>
                  {order.shippingAddress && (
                    <p>
                      <b>Delivery:</b>{" "}
                      {typeof order.shippingAddress === "string"
                        ? order.shippingAddress
                        : `${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`}
                    </p>
                  )}
                </div>

                {order.orderStatus === "Processing" && (
                  <button
                    className="cancelOrderButton"
                    disabled={busyOrder === order._id}
                    onClick={() => handleCancelOrder(order._id)}
                  >
                    <XCircle size={17} />
                    {busyOrder === order._id ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <button className="refreshOrders" onClick={fetchOrders}>
        <RefreshCw size={16} /> Refresh Orders
      </button>
    </main>
  );
}

export default Orders;
