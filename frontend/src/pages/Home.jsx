import { useEffect, useState } from "react";
import api from "../api/axios";
import ProductCard from "../components/products/ProductCard";
import Loading from "../components/common/Loading";
import Hero from "../components/home/Hero";
import Categories from "../components/home/Categories";
import FeaturedProducts from "../components/home/FeaturedProducts";
import FlashSale from "../components/home/FlashSale";
import LatestProducts from "../components/home/LatestProducts";
import Newsletter from "../components/home/Newsletter";



export default function Home() {
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await api.get("/products/");

        setProducts(response.data.results);
      } catch (err) {
        setError("Failed to load products.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);
if (loading) return <Loading />;

  if (error) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-bold text-red-600">
          {error}
        </h2>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-3xl font-bold">
          No Products Found
        </h2>

        <p className="mt-3 text-gray-500">
          Please check back later.
        </p>
      </div>
    );
  }

  return (
  <>
    <Hero />

    <Categories />

    <FeaturedProducts products={products} />

    <FlashSale products={products} />

    <LatestProducts products={products} />

    <section className="container mx-auto py-10">
      <h2 className="mb-8 text-3xl font-bold">
        All Products
      </h2>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}
      </div>
    </section>

    <Newsletter />
  </>
);}





