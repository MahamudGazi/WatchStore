import { useEffect, useState } from "react";
import {
    getAdminProducts,
    getBrands,
    getCategories,
    createAdminProduct,
    updateAdminProduct,
    deleteAdminProduct,
    uploadProductImage,
    deleteProductImage,
    updateProductImage,
    getProductImages,
} from "../../api/admin";

export default function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [brands, setBrands] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [galleryPreviews, setGalleryPreviews] = useState([]);
    const [galleryImages, setGalleryImages] = useState([]);

    const [editingGalleryImage, setEditingGalleryImage] =
        useState(null);

    const [galleryAltText, setGalleryAltText] =
        useState("");

    const [galleryNewFile, setGalleryNewFile] =
        useState(null);
    const [form, setForm] = useState({
        brand: "",
        category: "",
        name: "",
        sku: "",
        short_description: "",
        description: "",
        price: "",
        discount_price: "",
        stock: 0,
        is_featured: false,
        is_active: true,
        is_flash_sale: false,
        thumbnail: null,
    });

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        try {
            setLoading(true);
            setError("");

            const [
                productsData,
                brandsData,
                categoriesData,
            ] = await Promise.all([
                getAdminProducts(),
                getBrands(),
                getCategories(),
            ]);

            setProducts(
                Array.isArray(productsData)
                    ? productsData
                    : productsData.results || []
            );

            setBrands(
                Array.isArray(brandsData)
                    ? brandsData
                    : brandsData.results || []
            );

            setCategories(
                Array.isArray(categoriesData)
                    ? categoriesData
                    : categoriesData.results || []
            );
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.detail ||
                "Failed to load products."
            );
        } finally {
            setLoading(false);
        }
    }

    function resetForm() {
        setForm({
            brand: "",
            category: "",
            name: "",
            sku: "",
            short_description: "",
            description: "",
            price: "",
            discount_price: "",
            stock: 0,
            is_featured: false,
            is_active: true,
            is_flash_sale: false,
            thumbnail: null,
        });
    }

    function openAddModal() {
        setEditingProduct(null);
        resetForm();
        setGalleryImages([]);
        setGalleryFiles([]);
        setGalleryPreviews([]);
        setEditingGalleryImage(null);
        setGalleryAltText("");
        setGalleryNewFile(null);
        setError("");
        setShowModal(true);
    }


    function closeModal() {
        if (saving) return;

        setShowModal(false);
        setEditingProduct(null);

        setGalleryImages([]);
        setGalleryFiles([]);
        setGalleryPreviews([]);

        setEditingGalleryImage(null);
        setGalleryAltText("");
        setGalleryNewFile(null);

        setError("");
        resetForm();
    }


    async function openEditModal(product) {
        setEditingProduct(product);
        setEditingGalleryImage(null);
        setGalleryAltText("");
        setGalleryNewFile(null);
        setGalleryFiles([]);
        setGalleryPreviews([]);
        setError("");

        setForm({
            brand: product.brand || "",
            category: product.category || "",
            name: product.name || "",
            sku: product.sku || "",
            short_description: product.short_description || "",
            description: product.description || "",
            price: product.price || "",
            discount_price: product.discount_price || "",
            stock: product.stock ?? 0,
            is_featured: product.is_featured ?? false,
            is_active: product.is_active ?? true,
            is_flash_sale: product.is_flash_sale ?? false,
            thumbnail: null,
        });

        try {
            const images = await getProductImages(product.id);
            setGalleryImages(images);
        } catch (err) {
            console.error("Failed to load gallery images:", err);
            setGalleryImages([]);
        }

        setGalleryFiles([]);
        setGalleryPreviews([]);

        setShowModal(true);
    }

    function handleChange(e) {
        const { name, value, type, checked, files } = e.target;

        if (type === "checkbox") {
            setForm((prev) => ({
                ...prev,
                [name]: checked,
            }));

            return;
        }

        if (type === "file") {
            setForm((prev) => ({
                ...prev,
                [name]: files?.[0] || null,
            }));

            return;
        }

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    }


    function handleGalleryChange(e) {
        const files = Array.from(e.target.files || []);

        setGalleryFiles(files);

        const previews = files.map((file) => ({
            file,
            url: URL.createObjectURL(file),
        }));

        setGalleryPreviews(previews);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (saving) return;
        if (!form.brand) {
            setError("Please select a brand.");
            return;
        }

        if (!form.category) {
            setError("Please select a category.");
            return;
        }

        if (!form.name.trim()) {
            setError("Product name is required.");
            return;
        }

        if (!form.sku.trim()) {
            setError("SKU is required.");
            return;
        }

        if (!form.price || Number(form.price) <= 0) {
            setError("Price must be greater than 0.");
            return;
        }

        if (
            form.discount_price !== "" &&
            Number(form.discount_price) >= Number(form.price)
        ) {
            setError("Discount price must be lower than regular price.");
            return;
        }

        if (Number(form.stock) < 0) {
            setError("Stock cannot be negative.");
            return;
        }

        if (!form.short_description.trim()) {
            setError("Short description is required.");
            return;
        }

        if (!form.description.trim()) {
            setError("Description is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const formData = new FormData();

            formData.append("brand", form.brand);
            formData.append("category", form.category);
            formData.append("name", form.name);
            formData.append("sku", form.sku);
            formData.append(
                "short_description",
                form.short_description
            );
            formData.append(
                "description",
                form.description
            );
            formData.append("price", form.price);

            if (form.discount_price !== "") {
                formData.append(
                    "discount_price",
                    form.discount_price
                );
            }

            formData.append("stock", form.stock);

            formData.append(
                "is_featured",
                form.is_featured
            );

            formData.append(
                "is_active",
                form.is_active
            );

            formData.append(
                "is_flash_sale",
                form.is_flash_sale
            );

            if (form.thumbnail instanceof File) {
                formData.append(
                    "thumbnail",
                    form.thumbnail
                );
            }


            let savedProduct;

            if (editingProduct) {
                savedProduct = await updateAdminProduct(
                    editingProduct.id,
                    formData
                );
            } else {
                savedProduct = await createAdminProduct(
                    formData
                );
            }

            // Upload gallery images
            if (galleryFiles.length > 0) {
                for (const file of galleryFiles) {
                    await uploadProductImage(
                        savedProduct.id,
                        file
                    );
                }
                const updatedGallery = await getProductImages(
                    savedProduct.id
                );

                setGalleryImages(updatedGallery);
            }

            setShowModal(false);
            resetForm();

            await loadData();
        } catch (err) {
            console.error("Product save error:", err);

            const data = err.response?.data;

            if (!data) {
                setError("Server error. Please try again.");
                return;
            }

            if (typeof data === "string") {
                setError(data);
                return;
            }

            if (data.detail) {
                setError(data.detail);
                return;
            }

            if (data.error) {
                setError(data.error);
                return;
            }

            if (data.errors) {
                const errors = Object.entries(data.errors)
                    .map(([field, messages]) => {
                        const message = Array.isArray(messages)
                            ? messages.join(", ")
                            : messages;

                        return `${field}: ${message}`;
                    })
                    .join(" | ");

                setError(errors);
                return;
            }

            const errors = Object.entries(data)
                .map(([field, messages]) => {
                    const message = Array.isArray(messages)
                        ? messages.join(", ")
                        : messages;

                    return `${field}: ${message}`;
                })
                .join(" | ");

            setError(errors || "Failed to save product.");
        }
    }

    async function handleDelete(product) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) return;

        try {
            await deleteAdminProduct(product.id);

            setProducts((prev) =>
                prev.filter(
                    (item) =>
                        item.id !== product.id
                )
            );
        } catch (err) {
            console.error(err);

            alert(
                err.response?.data?.detail ||
                "Failed to delete product."
            );
        }
    }



    async function handleDeleteGalleryImage(imageId) {
        if (saving) return;
        if (!editingProduct) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete this gallery image?"
        );

        if (!confirmed) return;

        try {
            setSaving(true);

            await deleteProductImage(
                editingProduct.id,
                imageId
            );

            setGalleryImages((prev) =>
                prev.filter(
                    (image) => image.id !== imageId
                )
            );

        } catch (err) {
            console.error(
                "Gallery delete error:",
                err
            );

            const data = err.response?.data;

            alert(
                data?.detail ||
                data?.error ||
                "Failed to delete gallery image."
            );

        } finally {
            setSaving(false);
        }
    }

    function handleEditGalleryImage(image) {
        setEditingGalleryImage(image);
        setGalleryAltText(image.alt_text || "");
        setGalleryNewFile(null);
    }


    async function handleUpdateGalleryImage() {
        if (saving) return;

        if (!editingProduct || !editingGalleryImage) {
            return;
        }

        if (!galleryAltText.trim() && !galleryNewFile) {
            alert("Please change the image or enter alt text.");
            return;
        }

        try {
            setSaving(true);

            const updatedImage = await updateProductImage(
                editingProduct.id,
                editingGalleryImage.id,
                galleryNewFile,
                galleryAltText.trim()
            );

            setGalleryImages((prev) =>
                prev.map((image) =>
                    image.id === updatedImage.id
                        ? updatedImage
                        : image
                )
            );

            setEditingGalleryImage(null);
            setGalleryAltText("");
            setGalleryNewFile(null);

        } catch (err) {
            console.error(
                "Gallery update error:",
                err
            );

            const data = err.response?.data;

            if (data?.detail) {
                alert(data.detail);
            } else if (data?.error) {
                alert(data.error);
            } else {
                alert("Failed to update gallery image.");
            }

        } finally {
            setSaving(false);
        }
    }

    const filteredProducts = products.filter(
        (product) => {
            const text =
                search.toLowerCase();

            return (
                product.name
                    ?.toLowerCase()
                    .includes(text) ||
                product.sku
                    ?.toLowerCase()
                    .includes(text) ||
                product.brand_name
                    ?.toLowerCase()
                    .includes(text) ||
                product.category_name
                    ?.toLowerCase()
                    .includes(text)
            );
        }
    );

    function getStockStyle(stock) {
        const value = Number(stock);

        if (value === 0) {
            return "bg-red-100 text-red-700";
        }

        if (value <= 5) {
            return "bg-yellow-100 text-yellow-700";
        }

        return "bg-green-100 text-green-700";
    }

    return (
        <div className="min-h-screen bg-gray-100 p-3 sm:p-4 md:p-6 lg:p-8">

            {/* Header */}
            <div className="flex flex-col gap-4 mb-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-bold">
                        Product Management
                    </h1>

                    <p className="text-sm sm:text-base text-gray-500 mt-1">
                        Manage your store products
                    </p>
                </div>

                <button
                    onClick={openAddModal}
                    className="w-full sm:w-auto bg-black hover:bg-gray-800 text-white px-5 py-3 rounded-xl font-semibold ">
                    + Add Product
                </button>
            </div>


            {/* Error */}
            {error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
                    {error}
                </div>
            )}


            {/* Search */}
            <div className="bg-white rounded-xl shadow p-3 sm:p-4 mb-6">
                <input
                    type="text"
                    placeholder="Search product, SKU, brand or category..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="
w-full border rounded-lg px-4 py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-black"/>
            </div>


            {/* Loading */}
            {loading ? (
                <div className="bg-white rounded-xl shadow p-10 text-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-black mx-auto" />

                    <p className="text-gray-500 mt-4">
                        Loading products...
                    </p>
                </div>
            ) : (

                <div className="bg-white rounded-xl shadow overflow-hidden">
                    <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-black text-white">

                                <tr>

                                    <th className="p-4 text-left">
                                        Product
                                    </th>

                                    <th className="p-4 text-left">
                                        SKU
                                    </th>

                                    <th className="p-4 text-left">
                                        Category
                                    </th>

                                    <th className="p-4 text-left">
                                        Price
                                    </th>

                                    <th className="p-4 text-left">
                                        Stock
                                    </th>

                                    <th className="p-4 text-left">
                                        Status
                                    </th>

                                    <th className="p-4 text-left">
                                        Features
                                    </th>

                                    <th className="p-4 text-left">
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {filteredProducts.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="p-10 text-center text-gray-500"
                                        >
                                            No products found.
                                        </td>
                                    </tr>

                                ) : (

                                    filteredProducts.map(
                                        (product) => (

                                            <tr
                                                key={product.id}
                                                className="border-b hover:bg-gray-50"
                                            >

                                                {/* Product */}
                                                <td className="p-4">

                                                    <div className="flex items-center gap-3">

                                                        {product.thumbnail ? (
                                                            <img
                                                                src={product.thumbnail}
                                                                alt={product.name}
                                                                className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg object-cover border shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="w-14 h-14 rounded-lg bg-gray-200 flex items-center justify-center text-gray-500">
                                                                No Image
                                                            </div>
                                                        )}

                                                        <div className="min-w-0">
                                                            <p className="font-semibold truncate max-w-[180px]">
                                                                {product.name}
                                                            </p>

                                                            <p className="text-sm text-gray-500 truncate max-w-[180px]">
                                                                {product.brand_name || "-"}
                                                            </p>
                                                        </div>

                                                    </div>

                                                </td>


                                                {/* SKU */}
                                                <td className="p-4">
                                                    {product.sku}
                                                </td>


                                                {/* Category */}
                                                <td className="p-4">
                                                    {product.category_name || "-"}
                                                </td>


                                                {/* Price */}
                                                <td className="p-4">

                                                    {product.discount_price ? (
                                                        <div>

                                                            <p className="font-bold text-green-600">
                                                                ৳ {product.discount_price}
                                                            </p>

                                                            <p className="text-sm text-gray-400 line-through">
                                                                ৳ {product.price}
                                                            </p>

                                                        </div>
                                                    ) : (
                                                        <span className="font-bold">
                                                            ৳ {product.price}
                                                        </span>
                                                    )}

                                                </td>


                                                {/* Stock */}
                                                <td className="p-4">

                                                    <span
                                                        className={`px-3 py-1 rounded-full text-sm font-semibold ${getStockStyle(
                                                            product.stock
                                                        )}`}
                                                    >
                                                        {product.stock}
                                                    </span>

                                                </td>


                                                {/* Status */}
                                                <td className="p-4">

                                                    <span
                                                        className={`px-3 py-1 rounded-full text-sm font-semibold ${product.is_active
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-red-100 text-red-700"
                                                            }`}
                                                    >
                                                        {product.is_active
                                                            ? "Active"
                                                            : "Inactive"}
                                                    </span>

                                                </td>


                                                {/* Features */}
                                                <td className="p-4">

                                                    <div className="flex gap-2 flex-wrap">

                                                        {product.is_featured && (
                                                            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-semibold">
                                                                ⭐ Featured
                                                            </span>
                                                        )}

                                                        {product.is_flash_sale && (
                                                            <span className="bg-pink-100 text-pink-700 px-2 py-1 rounded text-xs font-semibold">
                                                                ⚡ Flash Sale
                                                            </span>
                                                        )}

                                                    </div>

                                                </td>


                                                {/* Actions */}
                                                <td className="p-4">

                                                    <div className="flex gap-2 whitespace-nowrap">
                                                        <button
                                                            onClick={() => openEditModal(product)}
                                                            className="
            bg-blue-500 hover:bg-blue-600
            text-white
            px-3 py-2
            rounded-lg
            text-sm
        "
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            onClick={() => handleDelete(product)}
                                                            className="
            bg-red-500 hover:bg-red-600
            text-white
            px-3 py-2
            rounded-lg
            text-sm
        "
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>

                                                </td>

                                            </tr>

                                        )
                                    )

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            )}


            {/* Modal */}
            {showModal && (

                <div className="
    fixed inset-0
    bg-black/60
    backdrop-blur-sm
    z-[100]
    flex
    items-end
    sm:items-center
    justify-center
    p-0 sm:p-4
">
                    <div className="
    bg-white
    w-full
    h-[95vh]
    sm:h-auto
    sm:max-h-[92vh]
    sm:max-w-4xl
    rounded-t-2xl
    sm:rounded-2xl
    shadow-2xl
    overflow-y-auto
">

                        {/* Modal Header */}
                        <div className="
    sticky top-0
    z-20
    bg-white/95
    backdrop-blur
    border-b
    px-4 py-3
    sm:px-5 sm:py-4
    flex
    items-center
    justify-between
">
                            <h2 className="text-lg sm:text-xl md:text-2xl font-bold truncate pr-4">
                                {editingProduct
                                    ? "Edit Product"
                                    : "Add Product"}
                            </h2>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="
        shrink-0
        w-9 h-9 sm:w-10 sm:h-10
        flex items-center justify-center
        rounded-full
        text-lg sm:text-xl
        text-gray-500
        hover:text-black
        hover:bg-gray-100
        disabled:opacity-50
    "
                            >
                                ✕
                            </button>
                        </div>


                        {/* Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="p-4 sm:p-5 md:p-6 space-y-5">
                            {error && (
                                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
                                    <p className="font-semibold">
                                        Please fix the following errors:
                                    </p>

                                    <p className="text-sm mt-1">
                                        {error}
                                    </p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">

                                {/* Brand */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        Brand
                                    </label>

                                    <select
                                        name="brand"
                                        value={form.brand}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-3"
                                    >

                                        <option value="">
                                            Select Brand
                                        </option>

                                        {brands.map(
                                            (brand) => (
                                                <option
                                                    key={brand.id}
                                                    value={brand.id}
                                                >
                                                    {brand.name}
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>


                                {/* Category */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        Category
                                    </label>

                                    <select
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-3"
                                    >

                                        <option value="">
                                            Select Category
                                        </option>

                                        {categories.map(
                                            (category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name}
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>


                                {/* Name */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        Product Name
                                    </label>

                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-3"
                                        placeholder="Product name"
                                    />

                                </div>


                                {/* SKU */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        SKU
                                    </label>

                                    <input
                                        name="sku"
                                        value={form.sku}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-3"
                                        placeholder="SKU"
                                    />

                                </div>


                                {/* Price */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        Price
                                    </label>

                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        name="price"
                                        value={form.price}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-3"
                                    />

                                </div>


                                {/* Discount Price */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        Discount Price
                                    </label>

                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        name="discount_price"
                                        value={form.discount_price}
                                        onChange={handleChange}
                                        className="w-full border rounded-lg px-4 py-3"
                                    />

                                </div>


                                {/* Stock */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        Stock
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        name="stock"
                                        value={form.stock}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-3"
                                    />

                                </div>


                                {/* Thumbnail */}
                                <div>
                                    <label className="block font-semibold mb-2">
                                        Thumbnail
                                    </label>

                                    <input
                                        type="file"
                                        name="thumbnail"
                                        accept="image/*"
                                        onChange={handleChange}
                                        className="w-full border rounded-lg px-4 py-3"
                                    />

                                </div>

                                <div className="mt-6">
                                    <label className="block font-semibold mb-2">
                                        Gallery Images
                                    </label>

                                    <input
                                        type="file"
                                        name="gallery"
                                        accept="image/*"
                                        multiple
                                        onChange={handleGalleryChange}
                                        className="w-full border rounded-lg px-4 py-3"
                                    />

                                    <div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4 mt-4">
                                        {galleryPreviews.map((preview, index) => (
                                            <div
                                                key={index}
                                                className="border rounded-lg overflow-hidden bg-white"
                                            >
                                                <img
                                                    src={preview.url}
                                                    alt={`Preview ${index + 1}`}
                                                    className="w-full h-32 sm:h-36 md:h-40 object-cover"
                                                />

                                                <p className="text-xs text-gray-500 p-2 truncate">
                                                    {preview.file.name}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>


                                {galleryImages.length > 0 && (
                                    <div className="mt-4">

                                        <p className="font-semibold mb-3">
                                            Existing Images
                                        </p>

                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                                            {galleryImages.map((image) => (
                                                <div
                                                    key={image.id}
                                                    className="border rounded-lg overflow-hidden bg-white shadow-sm"
                                                >

                                                    {/* Image */}
                                                    <img
                                                        src={image.image}
                                                        alt={
                                                            image.alt_text ||
                                                            "Gallery Image"
                                                        }
                                                        className="w-full h-32 object-cover"
                                                    />

                                                    {/* Image Info */}
                                                    <div className="p-3">

                                                        <p className="text-xs text-gray-500 truncate">
                                                            {image.alt_text ||
                                                                "Gallery Image"}
                                                        </p>

                                                        {/* Actions */}
                                                        <div className="flex flex-col gap-2 mt-3">

                                                            {/* Edit */}
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleEditGalleryImage(image)
                                                                }
                                                                disabled={saving}
                                                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-2 rounded-lg text-sm font-medium"
                                                            >
                                                                Edit
                                                            </button>

                                                            {/* Delete */}
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDeleteGalleryImage(
                                                                        image.id
                                                                    )
                                                                }
                                                                disabled={saving}
                                                                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white py-2 rounded-lg text-sm font-medium"
                                                            >
                                                                {saving
                                                                    ? "Processing..."
                                                                    : "Delete"}
                                                            </button>

                                                        </div>

                                                    </div>

                                                </div>
                                            ))}

                                        </div>

                                        {editingGalleryImage && (
                                            <div className="mt-6 p-4 border rounded-xl bg-gray-50">

                                                <h3 className="font-semibold text-lg mb-4">
                                                    Edit Gallery Image
                                                </h3>

                                                {/* Alt Text */}
                                                <div className="mb-4">

                                                    <label className="block font-semibold mb-2">
                                                        Alt Text
                                                    </label>

                                                    <input
                                                        type="text"
                                                        value={galleryAltText}
                                                        onChange={(e) =>
                                                            setGalleryAltText(e.target.value)
                                                        }
                                                        placeholder="Enter image description"
                                                        className="w-full border rounded-lg px-4 py-3"
                                                    />

                                                </div>

                                                {/* Replace Image */}
                                                <div className="mb-4">

                                                    <label className="block font-semibold mb-2">
                                                        Replace Image
                                                    </label>

                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) =>
                                                            setGalleryNewFile(
                                                                e.target.files?.[0] || null
                                                            )
                                                        }
                                                        className="w-full border rounded-lg px-4 py-3"
                                                    />

                                                </div>

                                                {/* Buttons */}
                                                <div className="flex gap-3">

                                                    <button
                                                        type="button"
                                                        onClick={handleUpdateGalleryImage}
                                                        disabled={saving}
                                                        className="flex-1 bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white py-2 rounded-lg font-medium"
                                                    >
                                                        {saving
                                                            ? "Saving..."
                                                            : "Save Changes"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={closeModal}
                                                        disabled={saving}
                                                        className="px-5 py-3 border rounded-lg hover:bg-gray-100 disabled:opacity-50"
                                                    >
                                                        Cancel
                                                    </button>

                                                </div>

                                            </div>
                                        )}

                                    </div>
                                )}

                            </div>



                            {/* Short Description */}
                            <div>

                                <label className="block font-semibold mb-2">
                                    Short Description
                                </label>

                                <input
                                    name="short_description"
                                    value={
                                        form.short_description
                                    }
                                    onChange={handleChange}
                                    required
                                    maxLength={300}
                                    className="w-full border rounded-lg px-4 py-3"
                                />

                            </div>


                            {/* Description */}
                            <div>

                                <label className="block font-semibold mb-2">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={
                                        form.description
                                    }
                                    onChange={handleChange}
                                    required
                                    rows="5"
                                    className="w-full border rounded-lg px-4 py-3"
                                />

                            </div>


                            {/* Checkboxes */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer">

                                    <input
                                        type="checkbox"
                                        name="is_featured"
                                        checked={
                                            form.is_featured
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    />

                                    <span className="font-semibold">
                                        ⭐ Featured
                                    </span>

                                </label>


                                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer">

                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={
                                            form.is_active
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    />

                                    <span className="font-semibold">
                                        🟢 Active
                                    </span>

                                </label>


                                <label className="flex items-center gap-3 border rounded-lg p-4 cursor-pointer">

                                    <input
                                        type="checkbox"
                                        name="is_flash_sale"
                                        checked={
                                            form.is_flash_sale
                                        }
                                        onChange={
                                            handleChange
                                        }
                                    />

                                    <span className="font-semibold">
                                        ⚡ Flash Sale
                                    </span>

                                </label>

                            </div>


                            {/* Buttons */}
                            <div className="
    flex
    flex-col-reverse
    sm:flex-row
    justify-end
    gap-3
    pt-4
    border-t
">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowModal(false)
                                    }
                                    className="
    w-full sm:w-auto
    px-5 py-3
    border
    rounded-lg
    hover:bg-gray-100
"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="
    w-full sm:w-auto
    bg-black
    hover:bg-gray-800
    disabled:bg-gray-400
    text-white
    px-6 py-3
    rounded-lg
    font-semibold
"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingProduct
                                            ? "Update Product"
                                            : "Create Product"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}