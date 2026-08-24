import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

export default function AdminLayout() {
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const menuItems = [
        {
            name: "Dashboard",
            path: "/admin/dashboard",
            icon: "📊",
        },
        {
            name: "Orders",
            path: "/admin/orders",
            icon: "📦",
        },
        {
            name: "Customers",
            path: "/admin/customers",
            icon: "👥",
        },
        {
            name: "Products",
            path: "/admin/products",
            icon: "⌚",
        },
        {
            name: "Inventory",
            path: "/admin/inventory",
            icon: "🏭",
        },
        {
            name: "Returns",
            path: "/admin/returns",
            icon: "↩️",
        },
        {
            name: "Refund Management",
            path: "/admin/refunds",
            icon: "💰",
        },
        {
            name: "Settings",
            path: "/admin/settings",
            icon: "⚙️",
        },
    ];

    /*
    |--------------------------------------------------------------------------
    | Close sidebar when route changes
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);


    /*
    |--------------------------------------------------------------------------
    | Prevent body scrolling when mobile sidebar is open
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (sidebarOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [sidebarOpen]);


    /*
    |--------------------------------------------------------------------------
    | Close sidebar with Escape key
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setSidebarOpen(false);
            }
        };

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, []);


    /*
    |--------------------------------------------------------------------------
    | Check active route
    |--------------------------------------------------------------------------
    */

    const isActiveRoute = (path) => {
        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
        );
    };


    return (
        <div className="min-h-screen w-full overflow-x-hidden bg-gray-100">


            {/* =================================================================
                MOBILE / TABLET HEADER
            ================================================================= */}

            <header
                className="
                    fixed
                    inset-x-0
                    top-0
                    z-40
                    flex
                    h-16
                    items-center
                    justify-between
                    border-b
                    border-gray-200
                    bg-white
                    px-4
                    shadow-sm
                    sm:px-6
                    lg:hidden
                "
            >

                {/* Logo */}

                <Link
                    to="/admin/dashboard"
                    className="
                        text-lg
                        font-bold
                        text-yellow-500
                        sm:text-xl
                    "
                >
                    WatchStore
                </Link>


                {/* Mobile Menu Button */}

                <button
                    type="button"
                    aria-label={
                        sidebarOpen
                            ? "Close navigation"
                            : "Open navigation"
                    }
                    aria-expanded={sidebarOpen}
                    onClick={() =>
                        setSidebarOpen(
                            (previous) => !previous
                        )
                    }
                    className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-lg
                        text-2xl
                        text-gray-700
                        transition
                        hover:bg-gray-100
                        active:bg-gray-200
                    "
                >
                    {sidebarOpen ? "✕" : "☰"}
                </button>

            </header>


            {/* =================================================================
                MOBILE OVERLAY
            ================================================================= */}

            <div
                onClick={() => setSidebarOpen(false)}
                className={`
                    fixed
                    inset-0
                    z-40
                    bg-black/60
                    backdrop-blur-[2px]
                    transition-opacity
                    duration-300
                    lg:hidden

                    ${
                        sidebarOpen
                            ? "visible opacity-100"
                            : "invisible opacity-0"
                    }
                `}
                aria-hidden="true"
            />


            {/* =================================================================
                SIDEBAR
            ================================================================= */}

            <aside
                className={`
                    fixed
                    left-0
                    top-0
                    z-50
                    flex
                    h-[100dvh]
                    w-[min(85vw,18rem)]
                    flex-col
                    bg-black
                    text-white
                    shadow-2xl

                    transform
                    transition-transform
                    duration-300
                    ease-in-out

                    ${
                        sidebarOpen
                            ? "translate-x-0"
                            : "-translate-x-full"
                    }

                    lg:w-64
                    lg:translate-x-0
                `}
            >


                {/* =================================================================
                    SIDEBAR HEADER
                ================================================================= */}

                <div
                    className="
                        flex
                        h-16
                        shrink-0
                        items-center
                        justify-between
                        border-b
                        border-gray-800
                        px-4
                        sm:h-20
                        sm:px-6
                    "
                >

                    <Link
                        to="/admin/dashboard"
                        className="
                            text-xl
                            font-bold
                            text-yellow-500
                            sm:text-2xl
                        "
                    >
                        WatchStore
                    </Link>


                    {/* Mobile close button */}

                    <button
                        type="button"
                        aria-label="Close navigation"
                        onClick={() =>
                            setSidebarOpen(false)
                        }
                        className="
                            flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            rounded-lg
                            text-xl
                            text-gray-400
                            transition
                            hover:bg-gray-800
                            hover:text-white
                            lg:hidden
                        "
                    >
                        ✕
                    </button>

                </div>


                {/* =================================================================
                    NAVIGATION
                ================================================================= */}

                <nav
                    className="
                        flex-1
                        overflow-y-auto
                        overflow-x-hidden
                        px-3
                        py-4
                        sm:px-4
                    "
                >

                    <div className="space-y-1.5 sm:space-y-2">

                        {menuItems.map((item) => {

                            const active =
                                isActiveRoute(item.path);

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() =>
                                        setSidebarOpen(false)
                                    }
                                    aria-current={
                                        active
                                            ? "page"
                                            : undefined
                                    }
                                    className={`
                                        flex
                                        min-h-11
                                        w-full
                                        items-center
                                        gap-3
                                        rounded-xl
                                        px-3
                                        py-3
                                        text-sm
                                        font-medium
                                        transition-all
                                        duration-200
                                        sm:px-4
                                        sm:text-base

                                        ${
                                            active
                                                ? "bg-white text-black shadow-md"
                                                : "text-gray-300 hover:bg-gray-800 hover:text-white"
                                        }
                                    `}
                                >

                                    <span
                                        className="
                                            flex
                                            w-6
                                            shrink-0
                                            items-center
                                            justify-center
                                            text-lg
                                        "
                                    >
                                        {item.icon}
                                    </span>

                                    <span className="truncate">
                                        {item.name}
                                    </span>

                                </Link>
                            );
                        })}

                    </div>

                </nav>


                {/* =================================================================
                    SIDEBAR FOOTER
                ================================================================= */}

                <div
                    className="
                        shrink-0
                        border-t
                        border-gray-800
                        p-3
                        sm:p-4
                    "
                >

                    <Link
                        to="/"
                        onClick={() =>
                            setSidebarOpen(false)
                        }
                        className="
                            flex
                            min-h-11
                            items-center
                            gap-3
                            rounded-xl
                            px-3
                            py-3
                            text-sm
                            text-gray-300
                            transition
                            hover:bg-gray-800
                            hover:text-white
                            sm:px-4
                            sm:text-base
                        "
                    >

                        <span className="shrink-0">
                            🏠
                        </span>

                        <span className="truncate">
                            Back to Store
                        </span>

                    </Link>

                </div>

            </aside>


            {/* =================================================================
                MAIN CONTENT
            ================================================================= */}

            <main
                className="
                    min-h-[100dvh]
                    w-full
                    min-w-0
                    overflow-x-hidden

                    pt-16

                    lg:ml-64
                    lg:w-[calc(100%-16rem)]
                    lg:pt-0
                "
            >

                <div
                    className="
                        w-full
                        min-w-0
                    "
                >
                    <Outlet />
                </div>

            </main>

        </div>
    );
}

