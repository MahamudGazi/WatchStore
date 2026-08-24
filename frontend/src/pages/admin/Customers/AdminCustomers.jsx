import { useEffect, useState } from "react";
import { getAdminCustomers } from "../../api/admin";

export default function AdminCustomers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadCustomers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAdminCustomers();

            setCustomers(data || []);
        } catch (err) {
            console.error("Customers loading error:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load customers."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    if (loading) {
        return (
            <div className="p-6">
                <h1 className="text-2xl font-bold">
                    Customers
                </h1>

                <p className="mt-4">
                    Loading customers...
                </p>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        Customers
                    </h1>

                    <p className="text-gray-500">
                        Manage your customers
                    </p>
                </div>
            </div>

            {error && (
                <div className="mb-4 p-4 rounded-lg bg-red-100 text-red-700">
                    {error}
                </div>
            )}

            {customers.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-xl border">
                    <p className="text-gray-500">
                        No customers found.
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto bg-white rounded-xl border">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b bg-gray-50">
                                <th className="p-4 text-left">
                                    ID
                                </th>

                                <th className="p-4 text-left">
                                    Customer
                                </th>

                                <th className="p-4 text-left">
                                    Email
                                </th>

                                <th className="p-4 text-left">
                                    Orders
                                </th>

                                <th className="p-4 text-left">
                                    Total Spent
                                </th>

                                <th className="p-4 text-left">
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {customers.map((customer) => (
                                <tr
                                    key={customer.id}
                                    className="border-b hover:bg-gray-50"
                                >
                                    <td className="p-4">
                                        {customer.id}
                                    </td>

                                    <td className="p-4 font-medium">
                                        {customer.first_name ||
                                        customer.last_name
                                            ? `${customer.first_name || ""} ${customer.last_name || ""}`
                                            : customer.username}
                                    </td>

                                    <td className="p-4">
                                        {customer.email}
                                    </td>

                                    <td className="p-4">
                                        {customer.total_orders}
                                    </td>

                                    <td className="p-4">
                                        ৳{customer.total_spent}
                                    </td>

                                    <td className="p-4">
                                        {customer.is_active ? (
                                            <span className="px-2 py-1 rounded-full bg-green-100 text-green-700">
                                                Active
                                            </span>
                                        ) : (
                                            <span className="px-2 py-1 rounded-full bg-red-100 text-red-700">
                                                Inactive
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}