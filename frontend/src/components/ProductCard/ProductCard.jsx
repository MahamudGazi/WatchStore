import Rating from "./Rating";
import WishlistButton from "./WishlistButton";
import QuickActions from "./QuickActions";


export default function ProductCard({ product }) {
    return (
        <div className="group overflow-hidden rounded-2xl border bg-white shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-2xl">

            {/* Image */}

            <div className="relative h-72 overflow-hidden">

                {product.discount_percentage > 0 && (
                    <span className="absolute left-3 top-3 z-10 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">
                        -{product.discount_percentage}%
                    </span>
                )}

                <img
                    src={
                        product.thumbnail ||
                        "https://via.placeholder.com/400x400?text=Watch"
                    }
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />

            </div>

            {/* Content */}

            <div className="space-y-3 p-5">

                <p className="text-sm uppercase tracking-wider text-gray-500">
                    {product.brand_name}
                </p>

                <h3 className="line-clamp-2 text-xl font-bold">
                    {product.name}
                </h3>

                <Rating rating={product.average_rating} />

                <div className="flex items-center gap-3">

                    {product.discount_price && (
                        <span className="text-sm text-gray-400 line-through">
                            ৳ {product.price}
                        </span>
                    )}

                    <span className="text-2xl font-bold text-yellow-600">
                        ৳ {product.discount_price || product.price}
                    </span>

                </div>

                <button className="w-full rounded-xl bg-yellow-500 py-3 font-semibold text-black transition hover:bg-yellow-400">
                    Add To Cart
                </button>

            </div>

            <div className="absolute right-3 top-3 flex flex-col gap-2">

                <WishlistButton
                    active={product.is_in_wishlist}
                    onClick={() =>
                        console.log("wishlist")
                    }
                />

            </div>

            <div className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 gap-3 group-hover:flex">

                <QuickActions
                    onView={() =>
                        console.log("view")
                    }

                    onCart={() =>
                        console.log("cart")
                    }
                />

            </div>

            <span
                className={`rounded-full px-2 py-1 text-xs font-semibold

${product.stock_status === "In Stock"
                        ? "bg-green-100 text-green-700"

                        : product.stock_status === "Low Stock"

                            ? "bg-yellow-100 text-yellow-700"

                            : "bg-red-100 text-red-700"
                    }`}
            >
                {product.stock_status}
            </span>


            {
                product.is_flash_sale && (

                    <span className="absolute left-3 bottom-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">

                        FLASH SALE

                    </span>

                )
            }

        </div>
    );
}