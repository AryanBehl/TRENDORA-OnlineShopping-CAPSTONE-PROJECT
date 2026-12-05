import { useEffect, useRef, useState } from "react";

import {
  Search,
  ShoppingCart,
  Moon,
  Sun,
  ArrowLeft,
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  CheckCircle,
  UserRound,
  Heart
} from "lucide-react";

import AuthModal from "./components/AuthModal";
import Orders from "./pages/Orders";
import Profile from "./pages/Profile";
import Wishlist from "./pages/Wishlist";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";

import API from "./services/api";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showAuth, setShowAuth] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);

  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showAdminProducts, setShowAdminProducts] = useState(false);
  const [showAdminOrders, setShowAdminOrders] = useState(false);

  const [orderSuccess, setOrderSuccess] = useState(null);

  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartBusy, setCartBusy] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [checkoutError, setCheckoutError] = useState("");

  // Saved addresses
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("manual");
  const [addressesLoading, setAddressesLoading] = useState(false);

  // Premium popup
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = (message, type = "success") => {
    clearTimeout(toastTimer.current);

    setToast({ message, type });

    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 2500);
  };

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  // Checkout address
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: ""
  });

  // Logged-in user
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Cart calculations
  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const getCartProduct = (item) => {
    return item.product || item.productId;
  };

  const cartTotal = cartItems.reduce((total, item) => {
    const product = getCartProduct(item);

    return (
      total +
      Number(product?.price || 0) *
        Number(item.quantity || 0)
    );
  }, 0);

  // Fetch products
  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch cart after login
  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCartItems([]);
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      const response = await API.get("/products");
      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Products loading failed:", error);
      showToast("Unable to load products.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchCart = async () => {
    setCartLoading(true);

    try {
      const response = await API.get("/cart");
      setCartItems(response.data.cart?.items || []);
    } catch (error) {
      console.error("Cart loading failed:", error);

      showToast(
        error.response?.data?.message || "Unable to load cart.",
        "error"
      );
    } finally {
      setCartLoading(false);
    }
  };

  // Add to cart
  const handleAddToCart = async (productId) => {
    if (!localStorage.getItem("token")) {
      showToast("Please login first to add products.", "error");
      setShowAuth(true);
      return;
    }

    try {
      await API.post("/cart/add", {
        productId,
        quantity: 1
      });

      await fetchCart();

      showToast(
        "Product added to your cart successfully!",
        "success"
      );
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          "Unable to add product to cart.",
        "error"
      );
    }
  };

  // Add to wishlist
  const handleAddToWishlist = async (productId) => {
    if (!localStorage.getItem("token")) {
      showToast("Please login to use wishlist.", "error");
      setShowAuth(true);
      return;
    }

    try {
      const response = await API.post("/wishlist/add", {
        productId
      });

      showToast(
        response.data.message || "Product added to wishlist!",
        "success"
      );
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          "Unable to add product to wishlist.",
        "error"
      );
    }
  };

  // Update cart quantity
  const handleQuantityChange = async (productId, quantity) => {
    if (quantity < 1) return;

    setCartBusy(true);

    try {
      await API.put(`/cart/update/${productId}`, {
        quantity
      });

      await fetchCart();

      showToast("Cart quantity updated!", "success");
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          "Unable to update quantity.",
        "error"
      );
    } finally {
      setCartBusy(false);
    }
  };

  // Remove from cart
  const handleRemoveFromCart = async (productId) => {
    setCartBusy(true);

    try {
      await API.delete(`/cart/remove/${productId}`);

      await fetchCart();

      showToast(
        "Product removed from your cart!",
        "success"
      );
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          "Unable to remove product.",
        "error"
      );
    } finally {
      setCartBusy(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setShowCart(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowProfile(false);
    setShowWishlist(false);
    setShowAdminDashboard(false);
    setShowAdminProducts(false);
    setShowAdminOrders(false);
    setOrderSuccess(null);

    setSavedAddresses([]);
    setSelectedAddressId("manual");

    showToast("You have logged out successfully.", "success");
  };

  // Checkout address input
  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setAddress((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Fetch saved addresses
  const fetchSavedAddresses = async () => {
    setAddressesLoading(true);

    try {
      const response = await API.get("/auth/me");

      const profile = response.data.user || response.data;
      const addresses = profile.addresses || [];

      setSavedAddresses(addresses);

      if (addresses.length > 0) {
        const defaultAddress =
          addresses.find((item) => item.isDefault) || addresses[0];

        setSelectedAddressId(defaultAddress._id);

        setAddress({
          fullName: defaultAddress.fullName || "",
          phone: defaultAddress.phone || "",
          addressLine: defaultAddress.addressLine || "",
          city: defaultAddress.city || "",
          state: defaultAddress.state || "",
          pincode: defaultAddress.pincode || ""
        });
      } else {
        setSelectedAddressId("manual");

        setAddress({
          fullName: "",
          phone: "",
          addressLine: "",
          city: "",
          state: "",
          pincode: ""
        });
      }
    } catch (error) {
      console.error("Saved addresses loading failed:", error);

      setSavedAddresses([]);
      setSelectedAddressId("manual");

      showToast(
        error.response?.data?.message ||
          "Unable to load saved addresses.",
        "error"
      );
    } finally {
      setAddressesLoading(false);
    }
  };

  // Select saved address
  const handleSavedAddressSelect = (e) => {
    const selectedId = e.target.value;

    setSelectedAddressId(selectedId);
    setCheckoutError("");

    if (selectedId === "manual") {
      setAddress({
        fullName: "",
        phone: "",
        addressLine: "",
        city: "",
        state: "",
        pincode: ""
      });

      return;
    }

    const selectedAddress = savedAddresses.find(
      (item) => item._id === selectedId
    );

    if (!selectedAddress) return;

    setAddress({
      fullName: selectedAddress.fullName || "",
      phone: selectedAddress.phone || "",
      addressLine: selectedAddress.addressLine || "",
      city: selectedAddress.city || "",
      state: selectedAddress.state || "",
      pincode: selectedAddress.pincode || ""
    });
  };

  // Open checkout
  const openCheckout = async () => {
    setShowCheckout(true);
    setCheckoutError("");

    setSavedAddresses([]);
    setSelectedAddressId("manual");

    await fetchSavedAddresses();
  };

  // Place COD order
  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    setCheckoutError("");

    if (!/^[6-9]\d{9}$/.test(address.phone)) {
      setCheckoutError(
        "Enter a valid 10-digit Indian mobile number."
      );
      return;
    }

    if (!/^\d{6}$/.test(address.pincode)) {
      setCheckoutError(
        "Enter a valid 6-digit pincode."
      );
      return;
    }

    setPlacingOrder(true);

    try {
      const response = await API.post("/orders", {
        shippingAddress: address,
        paymentMethod: "COD"
      });

      setOrderSuccess(response.data.order);

      setCartItems([]);
      setShowCheckout(false);
      setShowCart(false);
      setShowOrders(false);
      setShowProfile(false);
      setShowWishlist(false);
      setShowAdminDashboard(false);
      setShowAdminProducts(false);
      setShowAdminOrders(false);
      setCheckoutError("");

      showToast("Your order has been placed!", "success");
    } catch (error) {
      setCheckoutError(
        error.response?.data?.message ||
          "Unable to place your order."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  // Search, category and sorting
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = (product.name || "")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        category === "all" ||
        product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;

      if (sort === "name") {
        return (a.name || "").localeCompare(b.name || "");
      }

      return 0;
    });

  // Navigation
  const goHome = () => {
    setShowCart(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowProfile(false);
    setShowWishlist(false);
    setShowAdminDashboard(false);
    setShowAdminProducts(false);
    setShowAdminOrders(false);
    setOrderSuccess(null);
  };

  const openProfile = () => {
    setShowProfile(true);
    setShowOrders(false);
    setShowCart(false);
    setShowCheckout(false);
    setShowWishlist(false);
    setShowAdminDashboard(false);
    setShowAdminProducts(false);
    setShowAdminOrders(false);
    setOrderSuccess(null);
  };

  const openOrders = () => {
    setShowOrders(true);
    setShowProfile(false);
    setShowCart(false);
    setShowCheckout(false);
    setShowWishlist(false);
    setShowAdminDashboard(false);
    setShowAdminProducts(false);
    setShowAdminOrders(false);
    setOrderSuccess(null);
  };

  const openWishlist = () => {
    if (!user) {
      showToast("Please login to view your wishlist.", "error");
      setShowAuth(true);
      return;
    }

    setShowWishlist(true);
    setShowCart(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowProfile(false);
    setShowAdminDashboard(false);
    setShowAdminProducts(false);
    setShowAdminOrders(false);
    setOrderSuccess(null);
  };

  const openCart = () => {
    if (!user) {
      showToast("Please login to view your cart.", "error");
      setShowAuth(true);
      return;
    }

    setShowCart(true);
    setShowCheckout(false);
    setShowOrders(false);
    setShowProfile(false);
    setShowWishlist(false);
    setShowAdminDashboard(false);
    setShowAdminProducts(false);
    setShowAdminOrders(false);
    setOrderSuccess(null);

    fetchCart();
  };

  // Admin dashboard navigation
  const openAdminDashboard = () => {
    if (user?.role !== "admin") {
      showToast("Admin access required.", "error");
      return;
    }

    setShowAdminDashboard(true);
    setShowAdminProducts(false);
    setShowAdminOrders(false);
    setShowWishlist(false);
    setShowProfile(false);
    setShowOrders(false);
    setShowCart(false);
    setShowCheckout(false);
    setOrderSuccess(null);
  };
    return (
    <div className={dark ? "app dark" : "app"}>

      {/* NAVBAR */}

      <header className="navbar">

        <a
          href="#home"
          className="brand"
          onClick={goHome}
        >
          🛍️ Trendora
        </a>

        <nav>
          <a href="#home" onClick={goHome}>
            Home
          </a>

          <a
            href="#products"
            onClick={goHome}
          >
            Products
          </a>

          <a
            href="#about"
            onClick={goHome}
          >
            About
          </a>
        </nav>

        <div className="navActions">

          <button onClick={() => setDark(!dark)}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button onClick={() => setShowAuth(true)}>
            {user ? user.name : "Login / Signup"}
          </button>

          {user && (
            <>
              <button onClick={openProfile}>
                <UserRound size={16} />
                My Profile
              </button>

              <button onClick={openOrders}>
                My Orders
              </button>

              <button onClick={openWishlist}>
                <Heart size={16} />
                Wishlist
              </button>

              {user.role === "admin" && (
                <button onClick={openAdminDashboard}>
                  Admin Panel
                </button>
              )}

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          <button onClick={openCart}>
            <ShoppingCart size={18} />
            Cart ({cartCount})
          </button>

        </div>
      </header>

      {/* ADMIN ORDER MANAGEMENT */}

      {showAdminOrders ? (

        <AdminOrders
          onBack={() => {
            setShowAdminOrders(false);
            setShowAdminDashboard(true);
          }}
          showToast={showToast}
        />

      ) : showAdminProducts ? (

        <AdminProducts
          onBack={() => {
            setShowAdminProducts(false);
            setShowAdminDashboard(true);
          }}
          showToast={showToast}
        />

      ) : showAdminDashboard ? (

        <AdminDashboard
          onBack={() => setShowAdminDashboard(false)}
          onManageProducts={() => {
            setShowAdminDashboard(false);
            setShowAdminProducts(true);
          }}
          onManageOrders={() => {
            setShowAdminDashboard(false);
            setShowAdminOrders(true);
          }}
          showToast={showToast}
        />

      ) : showWishlist ? (

        /* WISHLIST PAGE */

        <Wishlist
          onBack={() => setShowWishlist(false)}
          onAddToCart={handleAddToCart}
          showToast={showToast}
        />

      ) : showProfile ? (

        /* PROFILE PAGE */

        <Profile
          onBack={() => setShowProfile(false)}
          showToast={showToast}
        />

      ) : showOrders ? (

        /* MY ORDERS */

        <Orders
          onBack={() => setShowOrders(false)}
          showToast={showToast}
        />

      ) : orderSuccess ? (

        /* ORDER SUCCESS */

        <main className="orderSuccess">

          <CheckCircle size={65} />

          <h1>Order Placed Successfully!</h1>

          <p>
            Thank you for shopping with Trendora.
          </p>

          <div className="successDetails">

            <p>
              <b>Order ID:</b> {orderSuccess._id}
            </p>

            <p>
              <b>Payment:</b> Cash on Delivery
            </p>

            <p>
              <b>Total:</b> ₹
              {Number(orderSuccess.totalAmount).toLocaleString("en-IN")}
            </p>

            <p>
              <b>Status:</b> {orderSuccess.orderStatus}
            </p>

          </div>

          <button onClick={goHome}>
            Continue Shopping
          </button>

        </main>

      ) : showCheckout ? (

        /* CHECKOUT PAGE */

        <main className="checkoutPage">

          <button
            className="backButton"
            onClick={() => setShowCheckout(false)}
          >
            <ArrowLeft size={18} />
            Back to Cart
          </button>

          <div className="cartHeading">
            <small>ALMOST THERE</small>
            <h1>Checkout</h1>
            <p>
              Enter your delivery details to place your order.
            </p>
          </div>

          <div className="checkoutLayout">

            <form
              className="checkoutForm"
              onSubmit={handlePlaceOrder}
            >

              <h2>Delivery Information</h2>

              {/* SAVED ADDRESS SELECTOR */}

              {addressesLoading ? (
                <p className="savedAddressLoading">
                  Loading your saved addresses...
                </p>
              ) : savedAddresses.length > 0 ? (
                <div className="checkoutSavedAddress">

                  <label htmlFor="savedAddressSelect">
                    Choose a Saved Address
                  </label>

                  <select
                    id="savedAddressSelect"
                    value={selectedAddressId}
                    onChange={handleSavedAddressSelect}
                    className="checkoutSavedAddressSelect"
                  >
                    {savedAddresses.map((item) => (
                      <option
                        key={item._id}
                        value={item._id}
                      >
                        {item.fullName} - {item.city}
                        {item.isDefault ? " (Default)" : ""}
                      </option>
                    ))}

                    <option value="manual">
                      + Enter a New Address
                    </option>
                  </select>

                  {selectedAddressId !== "manual" && (
                    <div className="selectedAddressInfo">
                      <CheckCircle size={17} />
                      <span>
                        Saved delivery address selected
                      </span>
                    </div>
                  )}

                </div>
              ) : (
                <p className="noSavedAddress">
                  No saved addresses found. Enter your delivery
                  address below.
                </p>
              )}

              <label>Full Name</label>

              <input
                name="fullName"
                value={address.fullName}
                onChange={handleAddressChange}
                placeholder="Enter your full name"
                required
                maxLength={80}
              />

              <label>Mobile Number</label>

              <input
                name="phone"
                type="tel"
                value={address.phone}
                onChange={handleAddressChange}
                placeholder="10-digit mobile number"
                maxLength={10}
                required
              />

              <label>House No. / Street / Area</label>

              <textarea
                name="addressLine"
                value={address.addressLine}
                onChange={handleAddressChange}
                placeholder="Enter complete delivery address"
                rows={3}
                maxLength={250}
                required
              />

              <div className="checkoutFields">

                <div>
                  <label>City</label>

                  <input
                    name="city"
                    value={address.city}
                    onChange={handleAddressChange}
                    placeholder="City"
                    required
                  />
                </div>

                <div>
                  <label>State</label>

                  <input
                    name="state"
                    value={address.state}
                    onChange={handleAddressChange}
                    placeholder="State"
                    required
                  />
                </div>

              </div>

              <label>Pincode</label>

              <input
                name="pincode"
                value={address.pincode}
                onChange={handleAddressChange}
                placeholder="6-digit pincode"
                maxLength={6}
                required
              />

              <h2 className="paymentTitle">
                Payment Method
              </h2>

              <div className="codOption">

                <span>💵</span>

                <div>
                  <b>Cash on Delivery (COD)</b>
                  <small>
                    Pay when your order arrives.
                  </small>
                </div>

                <input
                  type="radio"
                  checked
                  readOnly
                />

              </div>

              {checkoutError && (
                <p className="checkoutError">
                  {checkoutError}
                </p>
              )}

              <button
                className="checkoutButton"
                type="submit"
                disabled={
                  placingOrder ||
                  cartItems.length === 0 ||
                  addressesLoading
                }
              >
                {placingOrder
                  ? "Placing Order..."
                  : "Place Order"}
              </button>

            </form>

            {/* CHECKOUT SUMMARY */}

            <aside className="cartSummary">

              <h2>Order Summary</h2>

              {cartItems.map((item) => {
                const product = getCartProduct(item);

                if (!product) return null;

                return (
                  <div
                    className="checkoutSummaryItem"
                    key={product._id}
                  >
                    <span>
                      {product.name} × {item.quantity}
                    </span>

                    <b>
                      ₹
                      {(
                        Number(product.price) *
                        Number(item.quantity)
                      ).toLocaleString("en-IN")}
                    </b>
                  </div>
                );
              })}

              <hr />

              <div>
                <span>Total Items</span>
                <b>{cartCount}</b>
              </div>

              <div>
                <span>Delivery</span>
                <b>Free</b>
              </div>

              <div className="cartGrandTotal">
                <span>Total Payable</span>

                <b>
                  ₹{cartTotal.toLocaleString("en-IN")}
                </b>
              </div>

            </aside>

          </div>

        </main>

      ) : showCart ? (

        /* CART PAGE */

        <main className="cartPage">

          <button
            className="backButton"
            onClick={goHome}
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </button>

          <div className="cartHeading">
            <small>YOUR SHOPPING BAG</small>
            <h1>My Cart</h1>
            <p>
              Review your products before checkout.
            </p>
          </div>

          {cartLoading ? (

            <p className="message">
              Loading your cart...
            </p>

          ) : cartItems.length === 0 ? (

            <div className="emptyCart">

              <ShoppingBag size={55} />

              <h2>Your cart is empty</h2>

              <p>
                Looks like you haven't added anything yet.
              </p>

              <button onClick={goHome}>
                Start Shopping
              </button>

            </div>

          ) : (

            <div className="cartLayout">

              <div className="cartProducts">

                {cartItems.map((item) => {
                  const product = getCartProduct(item);
                  const productId = product?._id;

                  if (!productId) return null;

                  return (
                    <article
                      className="cartItem"
                      key={productId}
                    >

                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            "https://placehold.co/200x200?text=Trendora";
                        }}
                      />

                      <div className="cartItemInfo">

                        <small>{product.category}</small>

                        <h3>{product.name}</h3>

                        <b>
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </b>

                        <div className="quantityControl">

                          <button
                            disabled={
                              cartBusy || item.quantity <= 1
                            }
                            onClick={() =>
                              handleQuantityChange(
                                productId,
                                item.quantity - 1
                              )
                            }
                          >
                            <Minus size={15} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            disabled={cartBusy}
                            onClick={() =>
                              handleQuantityChange(
                                productId,
                                item.quantity + 1
                              )
                            }
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                      </div>

                      <div className="cartItemEnd">

                        <b>
                          ₹
                          {(
                            Number(product.price) *
                            Number(item.quantity)
                          ).toLocaleString("en-IN")}
                        </b>

                        <button
                          className="removeButton"
                          disabled={cartBusy}
                          onClick={() =>
                            handleRemoveFromCart(productId)
                          }
                        >
                          <Trash2 size={17} />
                          Remove
                        </button>

                      </div>

                    </article>
                  );
                })}

              </div>

              {/* CART SUMMARY */}

              <aside className="cartSummary">

                <h2>Order Summary</h2>

                <div>
                  <span>Total Items</span>
                  <b>{cartCount}</b>
                </div>

                <div>
                  <span>Subtotal</span>
                  <b>
                    ₹{cartTotal.toLocaleString("en-IN")}
                  </b>
                </div>

                <div>
                  <span>Delivery</span>
                  <b>Free</b>
                </div>

                <hr />

                <div className="cartGrandTotal">
                  <span>Total</span>
                  <b>
                    ₹{cartTotal.toLocaleString("en-IN")}
                  </b>
                </div>

                <button
                  className="checkoutButton"
                  onClick={openCheckout}
                >
                  Proceed to Checkout
                </button>

              </aside>

            </div>

          )}

        </main>
              ) : (

        /* HOMEPAGE */

        <main>

          <section className="hero" id="home">

            <div className="heroContent">

              <small>WELCOME TO TRENDORA</small>

              <h1>
                Find your next <em>favourite.</em>
              </h1>

              <p>
                Discover everyday essentials, smart gadgets
                and fresh styles — all in one place.
              </p>

              <a href="#products" className="primary">
                Explore Products →
              </a>

            </div>

            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
              alt="Trendora Shopping Store"
            />

          </section>

          {/* BENEFITS */}

          <section className="benefits">

            <div>
              🚚 <b>Easy Delivery</b>
              <small>Convenient orders</small>
            </div>

            <div>
              🔐 <b>Simple Checkout</b>
              <small>Secure accounts</small>
            </div>

            <div>
              💵 <b>Cash on Delivery</b>
              <small>Pay on arrival</small>
            </div>

            <div>
              ✨ <b>Quality Products</b>
              <small>Everyday shopping</small>
            </div>

          </section>

          {/* PRODUCTS */}

          <section className="section" id="products">

            <div className="heading">

              <small>THE TRENDORA COLLECTION</small>

              <h2>Shop Our Products</h2>

              <p>
                Search, filter and find what you need.
              </p>

            </div>

            <div className="toolbar">

              <div className="searchBox">

                <Search size={20} />

                <input
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

              </div>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="electronics">Electronics</option>
                <option value="clothing">Clothing</option>
                <option value="accessories">Accessories</option>
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="default">Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>

            </div>

            {loading ? (

              <p className="message">
                Loading products...
              </p>

            ) : filteredProducts.length === 0 ? (

              <p className="message">
                No products found.
              </p>

            ) : (

              <div className="grid">

                {filteredProducts.map((product) => (

                  <article
                    className="product"
                    key={product._id}
                  >

                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          "https://placehold.co/500x300?text=Trendora";
                      }}
                    />

                    <div className="productInfo">

                      <small>{product.category}</small>

                      <h3>{product.name}</h3>

                      <p>{product.description}</p>

                      <span className="stock">
                        {product.stock > 0
                          ? `${product.stock} items available`
                          : "Out of stock"}
                      </span>

                      <div className="productBottom">

                        <b>
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </b>

                        <div className="productActions">

                          <button
                            className="wishlistProductButton"
                            onClick={() =>
                              handleAddToWishlist(product._id)
                            }
                            aria-label="Add to wishlist"
                            title="Add to Wishlist"
                          >
                            <Heart size={17} />
                          </button>

                          <button
                            disabled={product.stock <= 0}
                            onClick={() =>
                              handleAddToCart(product._id)
                            }
                          >
                            Add to Cart
                          </button>

                        </div>

                      </div>

                    </div>

                  </article>

                ))}

              </div>

            )}

          </section>

          {/* ABOUT */}

          <section className="about" id="about">

            <small>ABOUT US</small>

            <h2>Shopping, made simpler.</h2>

            <p>
              Trendora is your everyday shopping companion.
              Explore products, manage your cart and enjoy
              a simple shopping experience.
            </p>

          </section>

        </main>

      )}

      {/* FOOTER */}

      {!showCart &&
        !showCheckout &&
        !showOrders &&
        !showProfile &&
        !showWishlist &&
        !showAdminDashboard &&
        !showAdminProducts &&
        !showAdminOrders &&
        !orderSuccess && (
          <footer>
            <h3>🛍️ Trendora</h3>
            <p>Your everyday shopping companion.</p>
            <small>
              © 2026 Trendora | Student Capstone Project
            </small>
          </footer>
        )}

      {/* AUTH MODAL */}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onLogin={(loggedInUser) => {
            setUser(loggedInUser);
            setShowAuth(false);
            showToast("Login successful!", "success");
          }}
        />
      )}

      {/* PREMIUM CENTER POPUP */}

      {toast && (
        <div
          className="toastOverlay"
          onClick={() => {
            clearTimeout(toastTimer.current);
            setToast(null);
          }}
        >
          <div
            className={`toastPopup ${toast.type}`}
            onClick={(e) => e.stopPropagation()}
          >

            <div className="toastIcon">
              {toast.type === "success" ? "✓" : "!"}
            </div>

            <h3>
              {toast.type === "success"
                ? "Success!"
                : "Oops!"}
            </h3>

            <p>{toast.message}</p>

            <button
              onClick={() => {
                clearTimeout(toastTimer.current);
                setToast(null);
              }}
            >
              Okay
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;