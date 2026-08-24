import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CartSummary from "../components/cart/CartSummary";
import { createOrder } from "../api/order";
import { createShippingAddress } from "../api/shipping";
import { getCart } from "../api/cart";

export default function Checkout() {
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    address_line: "",
    city: "",
    district: "",
    postal_code: "",
    payment_method: "COD",
  });

  const [cart, setCart] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, []);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }


  async function loadCart() {
    try {
      const data = await getCart();
      setCart(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handlePlaceOrder() {
    try {
      // 1. Create Shipping Address
      const shipping = await createShippingAddress({
        full_name: formData.full_name,
        phone: formData.phone,
        address_line: formData.address_line,
        city: formData.city,
        district: formData.district,
        postal_code: formData.postal_code,
      });

      console.log("Shipping:", shipping);

      // 2. Create Order
      const response = await createOrder({
        shipping_address_id: shipping.id,
        payment_method: formData.payment_method,
      });

      console.log("Order:", response);

      // 3. COD
      if (formData.payment_method === "COD") {
        navigate("/order-success");
        return;
      }

      // 4. SSLCommerz
      if (formData.payment_method === "SSL") {
        window.location.href = response.data.payment_url;
      }

    } catch (err) {
      console.error(
        "Checkout Error:",
        err.response?.data || err
      );
    }
  }
  return (
    <div className="container mx-auto px-4 py-10">

      <h1 className="mb-10 text-4xl font-bold">
        Checkout
      </h1>

      <div className="grid gap-10 lg:grid-cols-3">

        {/* Shipping Form */}

        <div className="lg:col-span-2 rounded-xl border bg-white p-8 shadow">

          <h2 className="mb-6 text-2xl font-bold">
            Shipping Information
          </h2>

          <form className="space-y-5">

            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Full Name"
              className="w-full rounded-lg border p-3"
            />


            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone Number"
              className="w-full rounded-lg border p-3"
            />

            <textarea
              rows="4"
              name="address_line"
              value={formData.address_line}
              onChange={handleChange}
              placeholder="Shipping Address"
              className="w-full rounded-lg border p-3"
            />

            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="City"
              className="w-full rounded-lg border p-3"
            />

            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              placeholder="District"
              className="w-full rounded-lg border p-3"
            />

            <input
              type="text"
              name="postal_code"
              value={formData.postal_code}
              onChange={handleChange}
              placeholder="Postal Code"
              className="w-full rounded-lg border p-3"
            />

            <div>

              <h3 className="mb-3 text-xl font-bold">
                Payment Method
              </h3>

              <label className="mb-2 flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="COD"
                  checked={formData.payment_method === "COD"}
                  onChange={handleChange}
                />

                Cash On Delivery
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="radio"
                  name="payment_method"
                  value="SSL"
                  checked={formData.payment_method === "SSL"}
                  onChange={handleChange}
                />
                SSLCommerz
              </label>

            </div>


            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full rounded-lg bg-yellow-500 py-3 font-bold text-white hover:bg-yellow-600"
            >
              Place Order
            </button>

          </form>

        </div>

        {/* Order Summary */}

        <CartSummary />

      </div>

    </div>
  );
}