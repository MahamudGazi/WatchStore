import { Link } from "react-router-dom";
import { FiShoppingBag } from "react-icons/fi";

export default function ProductCard({ product }) {
  const isInStock = product.stock > 5;

  return (
    <div className="group overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">

      {/* Product Image */}
      <Link
        to={`/products/${product.id}`}
        className="relative block overflow-hidden bg-gray-100"
      >
        <img
          src={product.thumbnail || "/placeholder.jpg"}
          alt={product.name}
          loading="lazy"
          className="h-48 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-56 md:h-60 lg:h-64"
        />

        {/* Stock Badge */}
        <span
          className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:left-3 sm:top-3 sm:text-xs ${
            isInStock
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {product.stock_status}
        </span>

        {/* Sale Badge */}
        {product.discount_price && (
          <span className="absolute right-2 top-2 rounded-full bg-red-500 px-2.5 py-1 text-[10px] font-semibold text-white sm:right-3 sm:top-3 sm:text-xs">
            SALE
          </span>
        )}
      </Link>

      {/* Content */}
      <div className="p-3 sm:p-4">

        {/* Product Name */}
        <Link to={`/products/${product.id}`}>
          <h3 className="line-clamp-2 min-h-[40px] text-sm font-semibold leading-5 text-gray-900 transition hover:text-yellow-600 sm:text-base md:text-lg">
            {product.name}
          </h3>
        </Link>

        {/* Description */}
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500 sm:text-sm">
          {product.short_description}
        </p>

        {/* Bottom */}
        <div className="mt-3 flex items-end justify-between gap-2 sm:mt-4">

          {/* Price */}
          <div className="min-w-0">

            {product.discount_price ? (
              <div className="flex flex-col sm:block">

                <span className="text-base font-bold text-yellow-600 sm:text-lg md:text-xl">
                  ৳ {product.discount_price}
                </span>

                <span className="text-xs text-gray-400 line-through sm:ml-2 sm:text-sm">
                  ৳ {product.price}
                </span>

              </div>
            ) : (
              <span className="text-base font-bold text-gray-900 sm:text-lg md:text-xl">
                ৳ {product.price}
              </span>
            )}

          </div>

          {/* Details Button */}
          <Link
            to={`/products/${product.id}`}
            className="flex shrink-0 items-center gap-1 rounded-lg bg-black px-2.5 py-2 text-xs font-medium text-white transition hover:bg-yellow-500 hover:text-black sm:px-3 sm:text-sm"
          >
            <FiShoppingBag size={14} />
            <span className="hidden sm:inline">
              View
            </span>
          </Link>

        </div>

      </div>

    </div>
  );
}

