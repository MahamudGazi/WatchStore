import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import { addToCart } from "../api/cart";
import Loading from "../components/common/Loading";

import ProductGrid from "../components/products/ProductGrid";

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const productRes = await api.get(`/products/${id}/`);

        setProduct(productRes.data);

        const relatedRes = await api.get("/products/");

        setRelatedProducts(
          relatedRes.data.results.filter(
            (item) => item.id !== Number(id)
          )
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  if (loading) return <Loading />;

  if (!product) {
    return (
      <h1 className="py-20 text-center text-3xl">
        Product Not Found
      </h1>
    );
  }

  async function handleAddToCart() {
    try {
      const response = await addToCart({
        product: product.id,
        quantity,
      });

      console.log(response);

      alert("Product Added Successfully");
    } catch (err) {
      console.error(err);
      alert("Add To Cart Failed");
    }
  }

  return (
    <div className="container mx-auto px-4 py-10">

      <div className="grid gap-12 lg:grid-cols-2">

        {/* Product Image */}
        <img
          src={product.thumbnail}
          alt={product.name}
          className="rounded-lg shadow-lg"
        />

        {/* Product Info */}
        <div>

          <h1 className="text-4xl font-bold">
            {product.name}
          </h1>

          <p className="mt-4 text-gray-600">
            {product.description}
          </p>

          <div className="mt-6">

            <span className="text-4xl font-bold text-yellow-600">
              ৳ {product.discount_price || product.price}
            </span>

            {product.discount_price && (
              <span className="ml-4 text-xl text-gray-400 line-through">
                ৳ {product.price}
              </span>
            )}

          </div>

          <div className="mt-6 space-y-2">

            <p>⭐ {product.average_rating}</p>

            <p>
              Stock :
              <span className="font-bold text-green-600">
                {" "}
                {product.stock_status}
              </span>
            </p>

          </div>

          {/* Quantity */}
          <div className="mt-8 flex items-center gap-4">

            <button
              onClick={() =>
                setQuantity((q) => Math.max(1, q - 1))
              }
              className="rounded border px-4 py-2"
            >
              -
            </button>

            <span className="text-xl font-bold">
              {quantity}
            </span>

            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="rounded border px-4 py-2"
            >
              +
            </button>

          </div>

          {/* Buttons */}
          <div className="mt-8 flex gap-4">

            <button
              onClick={handleAddToCart}
              className="rounded bg-yellow-500 px-8 py-3 font-bold text-white"
            >
              Add To Cart
            </button>

            <button
              className="rounded border border-red-500 px-8 py-3 text-red-500 hover:bg-red-500 hover:text-white"
            >
              Wishlist
            </button>



          </div>

        </div>

      </div>

      {/* Related Products */}

      <div className="mt-20">

        <h2 className="mb-8 text-3xl font-bold">
          Related Products
        </h2>

        <ProductGrid
          products={relatedProducts.slice(0, 4)}
        />

      </div>

    </div>
  );
}