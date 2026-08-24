import { useEffect, useState } from "react";

import { getCart } from "../api/cart";

import Loading from "../components/common/Loading";
import CartItem from "../components/cart/CartItem";
import CartSummary from "../components/cart/CartSummary";

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadCart() {
    try {
      const data = await getCart();
      setCart(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  if (loading) return <Loading />;

  if (!cart || cart.results.length === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-3xl font-bold">
          Your Cart is Empty
        </h1>

        <p className="mt-3 text-gray-500">
          Add some products to your cart.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">

      <h1 className="mb-10 text-4xl font-bold">
        Shopping Cart
      </h1>

      <div className="grid gap-10 lg:grid-cols-3">

        <div className="space-y-6 lg:col-span-2">

          {cart.results.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              reloadCart={loadCart}
            />
          ))}

        </div>

        <CartSummary cart={cart} />

      </div>

    </div>
  );
}