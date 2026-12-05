
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  User,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Save,
  X
} from "lucide-react";
import API from "../services/api";

const emptyAddress = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false
};

function Profile({ onBack, showToast }) {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [addresses, setAddresses] = useState([]);
  const [profileLoading, setProfileLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const fetchProfile = async () => {
    try {
      const response = await API.get("/auth/me");
      const user = response.data.user;

      setProfile({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || ""
      });

      setAddresses(user.addresses || []);

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...user,
          id: user._id || user.id
        })
      );
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Unable to load profile.",
        "error"
      );
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);

    try {
      const response = await API.put("/auth/profile", {
        name: profile.name,
        phone: profile.phone
      });

      setProfile({
        name: response.data.user.name,
        email: response.data.user.email,
        phone: response.data.user.phone || ""
      });

      const storedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...storedUser,
          ...response.data.user
        })
      );

      showToast?.("Profile updated successfully!", "success");
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Unable to update profile.",
        "error"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm(emptyAddress);
    setShowAddressForm(true);
  };

  const openEditAddress = (address) => {
    setEditingAddressId(address._id);
    setAddressForm({
      fullName: address.fullName || "",
      phone: address.phone || "",
      addressLine: address.addressLine || "",
      city: address.city || "",
      state: address.state || "",
      pincode: address.pincode || "",
      isDefault: Boolean(address.isDefault)
    });
    setShowAddressForm(true);
  };

  const handleAddressChange = (e) => {
    const { name, value, type, checked } = e.target;

    setAddressForm({
      ...addressForm,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    setSavingAddress(true);

    try {
      const response = editingAddressId
        ? await API.put(
            `/auth/addresses/${editingAddressId}`,
            addressForm
          )
        : await API.post("/auth/addresses", addressForm);

      setAddresses(response.data.addresses || []);
      setShowAddressForm(false);
      setAddressForm(emptyAddress);
      setEditingAddressId(null);

      showToast?.(response.data.message, "success");
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Unable to save address.",
        "error"
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    try {
      const response = await API.delete(
        `/auth/addresses/${addressId}`
      );

      setAddresses(response.data.addresses || []);
      showToast?.("Address deleted successfully.", "success");
    } catch (error) {
      showToast?.(
        error.response?.data?.message || "Unable to delete address.",
        "error"
      );
    }
  };

  if (profileLoading) {
    return (
      <div className="profileLoading">
        Loading your profile...
      </div>
    );
  }

  return (
    <main className="profilePage">
      <div className="profileContainer">
        <button className="profileBackBtn" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Store
        </button>

        <div className="profileHeading">
          <div>
            <span className="profileEyebrow">MY ACCOUNT</span>
            <h1>My Profile</h1>
            <p>Manage your personal details and delivery addresses.</p>
          </div>
          <div className="profileAvatar">
            <User size={34} />
          </div>
        </div>

        <section className="profileSection">
          <div className="profileSectionTitle">
            <User size={20} />
            <div>
              <h2>Personal Information</h2>
              <p>Update your account details.</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave}>
            <div className="profileFormGrid">
              <label>
                Full Name
                <input
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  required
                  placeholder="Enter your name"
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  value={profile.email}
                  disabled
                />
              </label>

              <label>
                Mobile Number
                <input
                  name="phone"
                  value={profile.phone}
                  onChange={handleProfileChange}
                  maxLength={10}
                  inputMode="numeric"
                  placeholder="10-digit mobile number"
                />
              </label>
            </div>

            <button
              type="submit"
              className="profileSaveBtn"
              disabled={savingProfile}
            >
              <Save size={17} />
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        <section className="profileSection">
          <div className="profileAddressHeading">
            <div className="profileSectionTitle">
              <MapPin size={20} />
              <div>
                <h2>Saved Addresses</h2>
                <p>Manage your delivery locations.</p>
              </div>
            </div>

            <button
              className="addAddressBtn"
              onClick={openAddAddress}
            >
              <Plus size={17} /> Add Address
            </button>
          </div>

          {showAddressForm && (
            <form
              className="addressForm"
              onSubmit={handleAddressSubmit}
            >
              <h3>
                {editingAddressId ? "Edit Address" : "Add New Address"}
              </h3>

              <div className="profileFormGrid">
                <label>
                  Full Name
                  <input
                    name="fullName"
                    value={addressForm.fullName}
                    onChange={handleAddressChange}
                    required
                  />
                </label>

                <label>
                  Mobile Number
                  <input
                    name="phone"
                    value={addressForm.phone}
                    onChange={handleAddressChange}
                    maxLength={10}
                    inputMode="numeric"
                    required
                  />
                </label>

                <label className="addressFullWidth">
                  Complete Address
                  <textarea
                    name="addressLine"
                    value={addressForm.addressLine}
                    onChange={handleAddressChange}
                    required
                    rows={3}
                    placeholder="House no., street, area..."
                  />
                </label>

                <label>
                  City
                  <input
                    name="city"
                    value={addressForm.city}
                    onChange={handleAddressChange}
                    required
                  />
                </label>

                <label>
                  State
                  <input
                    name="state"
                    value={addressForm.state}
                    onChange={handleAddressChange}
                    required
                  />
                </label>

                <label>
                  Pincode
                  <input
                    name="pincode"
                    value={addressForm.pincode}
                    onChange={handleAddressChange}
                    maxLength={6}
                    inputMode="numeric"
                    required
                  />
                </label>
              </div>

              <label className="defaultAddressOption">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={addressForm.isDefault}
                  onChange={handleAddressChange}
                />
                Set as default address
              </label>

              <div className="addressFormActions">
                <button
                  type="submit"
                  className="profileSaveBtn"
                  disabled={savingAddress}
                >
                  <Save size={16} />
                  {savingAddress ? "Saving..." : "Save Address"}
                </button>

                <button
                  type="button"
                  className="cancelAddressBtn"
                  onClick={() => setShowAddressForm(false)}
                >
                  <X size={16} /> Cancel
                </button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="noAddresses">
              <MapPin size={35} />
              <h3>No saved addresses yet</h3>
              <p>Add an address to make checkout quicker.</p>
            </div>
          ) : (
            <div className="savedAddressesGrid">
              {addresses.map((address) => (
                <article
                  className="savedAddressCard"
                  key={address._id}
                >
                  <div className="savedAddressTop">
                    <h3>{address.fullName}</h3>
                    {address.isDefault && (
                      <span className="defaultAddressBadge">
                        DEFAULT
                      </span>
                    )}
                  </div>

                  <p>{address.addressLine}</p>
                  <p>
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                  <p>Mobile: {address.phone}</p>

                  <div className="savedAddressActions">
                    <button
                      onClick={() => openEditAddress(address)}
                    >
                      <Pencil size={15} /> Edit
                    </button>

                    <button
                      className="deleteAddressBtn"
                      onClick={() => handleDeleteAddress(address._id)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Profile;
