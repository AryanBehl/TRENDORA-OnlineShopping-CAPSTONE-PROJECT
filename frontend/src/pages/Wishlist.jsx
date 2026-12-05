import "./Wishlist.css";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Trash2,
  ShoppingBag
} from "lucide-react";

import API from "../services/api";

function Wishlist({ onBack, onAddToCart, showToast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const fetchWishlist = async () => {
    try {
      const response = await API.get("/wishlist");
      setProducts(response.data.wishlist?.products || []);
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          "Unable to load wishlist.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeFromWishlist = async (productId) => {
    setBusyId(productId);

    try {
      await API.delete(`/wishlist/remove/${productId}`);

      setProducts((previous) =>
        previous.filter((product) => product._id !== productId)
      );

      showToast("Product removed from wishlist.", "success");
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          "Unable to remove product.",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAddToCart = async (product) => {
    setBusyId(product._id);

    try {
      await onAddToCart(product._id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="wishlistPage">
      <button className="backButton" onClick={onBack}>
        <ArrowLeft size={18} />
        Continue Shopping
      </button>

      <div className="wishlistHeading">
        <small>YOUR FAVOURITES</small>
        <h1>
          My Wishlist <Heart size={27} />
        </h1>
        <p>Your saved products, all in one place.</p>
      </div>

      {loading ? (
        <p className="message">Loading your wishlist...</p>
      ) : products.length === 0 ? (
        <div className="emptyWishlist">
          <ShoppingBag size={55} />
          <h2>Your wishlist is empty</h2>
          <p>Save products you love and find them here later.</p>
          <button onClick={onBack}>Explore Products</button>
        </div>
      ) : (
        <div className="wishlistGrid">
          {products.map((product) => (
            <article className="wishlistCard" key={product._id}>
              <img
                src={product.image}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://placehold.co/500x300?text=Trendora";
                }}
              />

              <div className="wishlistCardInfo">
                <small>{product.category}</small>
                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <div className="wishlistPrice">
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </div>

                <div className="wishlistActions">
                  <button
                    className="wishlistCartButton"
                    disabled={busyId === product._id || product.stock <= 0}
                    onClick={() => handleAddToCart(product)}
                  >
                    <ShoppingCart size={16} />
                    {product.stock <= 0
                      ? "Out of Stock"
                      : "Add to Cart"}
                  </button>

                  <button
                    className="wishlistRemoveButton"
                    disabled={busyId === product._id}
                    onClick={() => removeFromWishlist(product._id)}
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Wishlist;
