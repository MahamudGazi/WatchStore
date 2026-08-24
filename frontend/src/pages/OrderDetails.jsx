import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getOrderDetails } from "../api/order";

export default function OrderDetails() {

    const { id } = useParams();

    const [order, setOrder] = useState(null);

    useEffect(() => {
        loadOrder();
    }, []);

    async function loadOrder() {
        try {
            const data = await getOrderDetails(id);
            setOrder(data);
        } catch (err) {
            console.log(err);
        }
    }

    if (!order) {
        return <h2 className="text-center mt-10">Loading...</h2>;
    }


    async function handleCancel() {

        if (
            !window.confirm(
                "Cancel this order?"
            )
        ) return;

        try {

            await cancelOrder(order.id);

            loadOrder();

            alert("Order Cancelled");

        } catch (err) {

            console.log(err);

        }

    }

    return (
        <div className="container mx-auto max-w-7xl py-10">

            {/* Order Summary */}

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">

                <div className="p-6 border-b">

                    <h2 className="text-3xl font-bold">
                        Order Details
                    </h2>

                    <p className="text-gray-500 mt-1">
                        View and track your order information
                    </p>

                </div>

                <div className="grid md:grid-cols-3">

                    <div className="p-6 border-r border-b">

                        <p className="text-gray-500 text-sm">
                            Order Number
                        </p>

                        <h3 className="font-semibold mt-2 break-all">
                            {order.order_number}
                        </h3>

                    </div>

                    <div className="p-6 border-r border-b">

                        <p className="text-gray-500 text-sm">
                            Status
                        </p>

                        <span className="inline-flex mt-2 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">
                            {order.status}
                        </span>

                    </div>

                    <div className="p-6 border-b">

                        <p className="text-gray-500 text-sm">
                            Order Date
                        </p>

                        <h3 className="font-semibold mt-2">
                            {new Date(order.created_at).toLocaleString()}
                        </h3>

                    </div>

                    <div className="p-6 border-r">

                        <p className="text-gray-500 text-sm">
                            Payment Method
                        </p>

                        <h3 className="font-semibold mt-2">
                            {order.payment_method}
                        </h3>

                    </div>

                    <div className="p-6 border-r">

                        <p className="text-gray-500 text-sm">
                            Delivery Charge
                        </p>

                        <h3 className="font-semibold mt-2">
                            ৳ {order.delivery_charge}
                        </h3>

                    </div>

                    <div className="p-6">

                        <p className="text-gray-500 text-sm">
                            Grand Total
                        </p>

                        <h2 className="text-3xl font-bold text-green-600 mt-2">
                            ৳ {order.grand_total}
                        </h2>

                        {
                            (
                                order.status === "Pending" ||
                                order.status === "Confirmed"
                            ) && (

                                <button
                                    onClick={handleCancel}
                                    className="mt-6 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                                >
                                    Cancel Order
                                </button>

                            )
                        }

                    </div>

                </div>

            </div>

            {/* Ordered Items */}

            <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">

                <h2 className="text-2xl font-bold mb-6">
                    Ordered Items
                </h2>

                {order.items.map((item) => (

                    <div
                        key={item.id}
                        className="flex gap-5 border rounded-xl p-4 mb-4 hover:shadow-lg transition"
                    >

                        <img
                            src={
                                item.product_image ||
                                "https://via.placeholder.com/120x120?text=Product"
                            }
                            alt={item.product_name}
                            className="w-28 h-28 rounded-lg object-cover border"
                        />

                        <div className="flex-1">

                            <h3 className="text-lg font-semibold">
                                {item.product_name}
                            </h3>

                            <p className="text-gray-500 mt-2">
                                Quantity : {item.quantity}
                            </p>

                            <p className="text-gray-500">
                                Price : ৳ {item.price}
                            </p>

                        </div>

                        <div className="flex items-center">

                            <h3 className="text-2xl font-bold text-green-600">
                                ৳ {item.subtotal}
                            </h3>

                        </div>

                    </div>

                ))}



            </div>

            <div className="mt-8 bg-white rounded-2xl shadow-lg p-6">

                <h2 className="text-xl font-bold mb-6">
                    Order Timeline
                </h2>

                <div className="space-y-6">

                    {order.status_history.map((history, index) => (

                        <div
                            key={history.id}
                            className="flex gap-4"
                        >

                            <div className="flex flex-col items-center">

                                <div className="w-4 h-4 rounded-full bg-green-500"></div>

                                {
                                    index !== order.status_history.length - 1 &&
                                    (
                                        <div className="w-1 h-16 bg-gray-300"></div>
                                    )
                                }

                            </div>

                            <div>

                                <h3 className="font-semibold">
                                    {history.status}
                                </h3>

                                <p className="text-gray-500 text-sm">
                                    {history.remarks}
                                </p>

                                <p className="text-xs text-gray-400 mt-1">
                                    {new Date(history.changed_at).toLocaleString()}
                                </p>

                            </div>

                        </div>

                    ))}

                </div>

            </div>


        </div>


    );

}