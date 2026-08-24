import useCategories from "../../hooks/useCategories";

export default function FeaturedCategories() {

  const {
    categories,
    loading,
  } = useCategories();

  if (loading) {
    return (
      <div className="py-20 text-center">
        Loading...
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">

      <h2 className="mb-10 text-center text-4xl font-bold">
        Shop By Category
      </h2>

      <div className="grid gap-6 md:grid-cols-4">

        {categories.map((category) => (

          <div
            key={category.id}
            className="rounded-xl border p-6 shadow transition hover:-translate-y-2 hover:shadow-xl"
          >
            <h3 className="text-xl font-bold">
              {category.name}
            </h3>

            <p className="mt-2 text-gray-500">
              {category.description}
            </p>

          </div>

        ))}

      </div>

    </section>
  );
}