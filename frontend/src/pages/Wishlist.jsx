import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://127.0.0.1:8000/api";

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  // ============================
  // Fetch Wishlist
  // ============================
  const fetchWishlist = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/wishlist/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setWishlist(response.data.results || response.data || []);
    } catch (err) {
      console.error("Wishlist error:", err);

      if (err.response?.status === 401) {
        setError("Please login to view your wishlist.");
      } else if (err.response?.status === 403) {
        setError("You don't have permission to access wishlist.");
      } else {
        setError("Failed to load wishlist.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchWishlist();
    } else {
      setLoading(false);
      setError("Please login to view your wishlist.");
    }
  }, []);

  // ============================
  // Remove Wishlist
  // ============================
  const removeFromWishlist = async (id) => {
    try {
      setRemovingId(id);

      await axios.delete(
        `${API_URL}/wishlist/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setWishlist((prev) =>
        prev.filter((item) => item.id !== id)
      );
    } catch (err) {
      console.error("Remove wishlist error:", err);
      alert("Failed to remove item.");
    } finally {
      setRemovingId(null);
    }
  };

  // ============================
  // Loading
  // ============================
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-gray-300 border-t-black rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-gray-600">
            Loading wishlist...
          </p>
        </div>
      </div>
    );
  }

  // ============================
  // Error
  // ============================
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center max-w-md w-full">
          <div className="text-5xl mb-4">❤️</div>

          <h2 className="text-xl font-semibold text-gray-900">
            Wishlist
          </h2>

          <p className="text-gray-500 mt-2">
            {error}
          </p>

          <button
            onClick={fetchWishlist}
            className="mt-6 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ============================
  // Empty Wishlist
  // ============================
  if (wishlist.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="text-center bg-white rounded-2xl p-8 sm:p-14 shadow-sm">
            <div className="text-6xl mb-5">
              ♡
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Your Wishlist is Empty
            </h1>

            <p className="text-gray-500 mt-3 max-w-md mx-auto">
              Save your favorite products here and
              come back later.
            </p>

            <a
              href="/products"
              className="inline-block mt-7 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition"
            >
              Continue Shopping
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ============================
  // Wishlist
  // ============================
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 sm:mb-8">

          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
              My Wishlist
            </h1>

            <p className="text-gray-500 mt-1 text-sm sm:text-base">
              {wishlist.length}{" "}
              {wishlist.length === 1 ? "item" : "items"} saved
            </p>
          </div>

          <div className="text-2xl">
            ❤️
          </div>
        </div>

        {/* Wishlist Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">

          {wishlist.map((item) => (
            <div
              key={item.id}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
            >

              {/* Product Image */}
              <div className="relative aspect-square bg-gray-100 overflow-hidden">

                {item.product_image ? (
                  <img
                    src={item.product_image}
                    alt={
                      item.product_name ||
                      "Product"
                    }
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <span className="text-5xl">
                      ⌚
                    </span>
                  </div>
                )}

                {/* Wishlist button */}
                <button
                  onClick={() =>
                    removeFromWishlist(item.id)
                  }
                  disabled={removingId === item.id}
                  className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow hover:bg-red-50 transition"
                  title="Remove from wishlist"
                >
                  {removingId === item.id ? (
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="text-red-500 text-xl">
                      ♥
                    </span>
                  )}
                </button>
              </div>

              {/* Product Info */}
              <div className="p-4">

                <h2 className="font-semibold text-gray-900 text-base sm:text-lg line-clamp-2 min-h-[48px]">
                  {item.product_name ||
                    "Product"}
                </h2>

                <div className="mt-2 flex items-center justify-between gap-3">

                  <span className="text-lg sm:text-xl font-bold text-gray-900">
                    ৳{" "}
                    {Number(
                      item.product_price || 0
                    ).toLocaleString()}
                  </span>

                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">

                  <button
                    className="flex-1 bg-black text-white py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition"
                  >
                    Add to Cart
                  </button>

                  <button
                    onClick={() =>
                      removeFromWishlist(item.id)
                    }
                    disabled={
                      removingId === item.id
                    }
                    className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition"
                  >
                    Remove
                  </button>

                </div>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}