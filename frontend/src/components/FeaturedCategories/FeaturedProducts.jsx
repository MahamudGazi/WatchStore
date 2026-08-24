import ProductCard from "../ProductCard/ProductCard";
import useProducts from "../../hooks/useProducts";

export default function FeaturedProducts() {

  const {
    products,
    loading,
    error,
  } = useProducts();

  if (loading)
    return (
      <div className="py-20 text-center">
        Loading...
      </div>
    );

  if (error)
    return (
      <div className="py-20 text-center text-red-500">
        {error}
      </div>
    );

  return (
    <section className="container mx-auto py-10">

      <h2 className="mb-8 text-3xl font-bold">
        Featured Products
      </h2>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">

        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}

      </div>

    </section>
  );
}