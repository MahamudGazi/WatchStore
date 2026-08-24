// import { NavLink } from "react-router-dom";
// import {
//   LayoutDashboard,
//   ShoppingBag,
//   RotateCcw,
//   Users,
//   Wallet,
//   X,
//   Boxes,
//   Warehouse,
//   Settings,
// } from "lucide-react";

// export default function AdminSidebar({
//   isOpen,
//   setIsOpen,
// }) {
//   const menuItems = [
//     {
//       name: "Dashboard",
//       path: "/admin/dashboard",
//       icon: LayoutDashboard,
//     },
//     {
//       name: "Orders",
//       path: "/admin/orders",
//       icon: ShoppingBag,
//     },
//     {
//       name: "Customers",
//       path: "/admin/customers",
//       icon: Users,
//     },
//     {
//       name: "Products",
//       path: "/admin/products",
//       icon: Boxes,
//     },
//     {
//       name: "Inventory",
//       path: "/admin/inventory",
//       icon: Warehouse,
//     },
//     {
//       name: "Returns",
//       path: "/admin/returns",
//       icon: RotateCcw,
//     },
//     {
//       name: "Refunds",
//       path: "/admin/refunds",
//       icon: Wallet,
//     },
//     {
//       name: "Settings",
//       path: "/admin/settings",
//       icon: Settings,
//     },
//   ];

//   return (
//     <>
//       {/* Mobile Overlay */}
//       {isOpen && (
//         <div
//           onClick={() => setIsOpen(false)}
//           className="fixed inset-0 z-40 bg-black/60 lg:hidden"
//         />
//       )}

//       {/* Sidebar */}
//       <aside
//         className={`
//           fixed left-0 top-0 z-50
//           flex h-screen w-72 flex-col
//           bg-black text-white shadow-2xl
//           transition-transform duration-300 ease-in-out

//           lg:w-64
//           lg:translate-x-0

//           ${
//             isOpen
//               ? "translate-x-0"
//               : "-translate-x-full"
//           }
//         `}
//       >
//         {/* Logo */}
//         <div className="flex h-20 shrink-0 items-center justify-between border-b border-gray-800 px-5 sm:px-6">
//           <h1 className="text-xl font-bold text-yellow-500 sm:text-2xl">
//             WatchStore
//           </h1>

//           {/* Mobile Close */}
//           <button
//             onClick={() => setIsOpen(false)}
//             className="rounded-lg p-2 text-gray-400 hover:bg-gray-800 hover:text-white lg:hidden"
//           >
//             <X size={24} />
//           </button>
//         </div>

//         {/* Navigation */}
//         <nav className="flex-1 overflow-y-auto p-4">
//           <div className="space-y-2">
//             {menuItems.map((item) => {
//               const Icon = item.icon;

//               return (
//                 <NavLink
//                   key={item.path}
//                   to={item.path}
//                   onClick={() => setIsOpen(false)}
//                   className={({ isActive }) =>
//                     `
//                     flex items-center gap-3
//                     rounded-xl px-4 py-3
//                     text-sm font-medium
//                     transition-all duration-200
//                     sm:text-base

//                     ${
//                       isActive
//                         ? "bg-white text-black shadow-lg"
//                         : "text-gray-300 hover:bg-gray-800 hover:text-white"
//                     }
//                     `
//                   }
//                 >
//                   <Icon size={21} />

//                   <span>{item.name}</span>
//                 </NavLink>
//               );
//             })}
//           </div>
//         </nav>

//         {/* Bottom */}
//         <div className="shrink-0 border-t border-gray-800 p-4">
//           <p className="text-center text-xs text-gray-500">
//             © {new Date().getFullYear()} WatchStore
//           </p>
//         </div>
//       </aside>
//     </>
//   );
// }