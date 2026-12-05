
import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, ArrowLeft, X, Package } from "lucide-react";
import API from "../services/api";
import "./AdminProducts.css";

const emptyProduct = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
  stock: ""
};

export default function AdminProducts({ onBack, showToast }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await API.get("/products");
      const data = response.data;
      setProducts(Array.isArray(data) ? data : data.products || []);
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Products load nahi ho paaye.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyProduct);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      category: product.category || "",
      image: product.image || product.imageUrl || "",
      stock: product.stock ?? ""
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      Number(form.price) < 0 ||
      form.price === "" ||
      form.stock === "" ||
      Number(form.stock) < 0
    ) {
      showToast?.("Saari details sahi se fill karo.", "error");
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    };

    try {
      setSaving(true);

      if (editingId) {
        await API.put(`/products/${editingId}`, payload);
        showToast?.("Product successfully updated!", "success");
      } else {
        await API.post("/products", payload);
        showToast?.("New product added successfully!", "success");
      }

      setShowForm(false);
      setForm(emptyProduct);
      setEditingId(null);
      await fetchProducts();
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Product save nahi hua.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Kya tum ye product delete karna chahte ho?")) {
      return;
    }

    try {
      await API.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((product) => product._id !== id));
      showToast?.("Product deleted successfully!", "success");
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Product delete nahi hua.",
        "error"
      );
    }
  };

  return (
    <div className="adminProductsPage">
      <div className="adminProductsHeader">
        <div>
          <button className="adminBackButton" onClick={onBack}>
            <ArrowLeft size={18} /> Back to Dashboard
          </button>
          <h1>Product Management</h1>
          <p>Add, edit, delete and manage your store products.</p>
        </div>

        <button className="adminAddButton" onClick={openAddForm}>
          <Plus size={19} /> Add Product
        </button>
      </div>

      <div className="adminProductSummary">
        <Package size={25} />
        <div>
          <strong>{products.length}</strong>
          <span>Total Products</span>
        </div>
      </div>

      {showForm && (
        <div className="adminProductFormOverlay">
          <form className="adminProductForm" onSubmit={handleSubmit}>
            <div className="adminFormHeader">
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
              <button
                type="button"
                className="adminCloseButton"
                onClick={() => setShowForm(false)}
              >
                <X size={21} />
              </button>
            </div>

            <label>Product Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter product description"
              required
            />

            <label>Category</label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. Electronics, Fashion"
              required
            />

            <div className="adminFormRow">
              <div>
                <label>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Price"
                  required
                />
              </div>
              <div>
                <label>Stock</label>
                <input
                  type="number"
                  name="stock"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="Quantity"
                  required
                />
              </div>
            </div>

            <label>Image URL</label>
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="Paste product image URL"
            />

            <button
              type="submit"
              className="adminSaveButton"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Product"
                : "Add Product"}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <p className="adminProductMessage">Loading products...</p>
      ) : products.length === 0 ? (
        <div className="adminProductEmpty">
          <Package size={42} />
          <h3>No products found</h3>
          <p>Click Add Product to add your first product.</p>
        </div>
      ) : (
        <div className="adminProductsTableWrapper">
          <table className="adminProductsTable">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="adminProductNameCell">
                      {(product.image || product.imageUrl) && (
                        <img
                          src={product.image || product.imageUrl}
                          alt={product.name}
                        />
                      )}
                      <strong>{product.name}</strong>
                    </div>
                  </td>
                  <td>{product.category || "—"}</td>
                  <td>₹{Number(product.price || 0).toLocaleString("en-IN")}</td>
                  <td>
                    <span className={Number(product.stock) > 0 ? "stockAvailable" : "stockUnavailable"}>
                      {product.stock ?? 0}
                    </span>
                  </td>
                  <td>
                    <div className="adminProductActions">
                      <button
                        className="adminEditButton"
                        onClick={() => openEditForm(product)}
                        title="Edit product"
                      >
                        <Edit size={17} />
                      </button>
                      <button
                        className="adminDeleteButton"
                        onClick={() => handleDelete(product._id)}
                        title="Delete product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
