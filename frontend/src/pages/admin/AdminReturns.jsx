import { useEffect, useState } from "react";

import {
    getPendingReturns,
    approveReturn,
    rejectReturn,
} from "../../api/admin";

export default function AdminReturns() {
    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);

    useEffect(() => {
        loadReturns();
    }, []);

    async function loadReturns() {
        try {
            setLoading(true);

            const data = await getPendingReturns();

            setReturns(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error(
                "Failed to load return requests:",
                error
            );

            setReturns([]);
        } finally {
            setLoading(false);
        }
    }

    async function handleApprove(orderId) {
        const confirmApprove = window.confirm(
            "Are you sure you want to approve this return?"
        );

        if (!confirmApprove) return;

        try {
            setProcessing(orderId);

            await approveReturn(orderId);

            alert("Return approved successfully.");

            await loadReturns();
        } catch (error) {
            console.error(
                "Approve return error:",
                error
            );

            alert(
                error.response?.data?.error ||
                "Failed to approve return."
            );
        } finally {
            setProcessing(null);
        }
    }

    async function handleReject(orderId) {
        const confirmReject = window.confirm(
            "Are you sure you want to reject this return?"
        );

        if (!confirmReject) return;

        try {
            setProcessing(orderId);

            await rejectReturn(orderId);

            alert("Return rejected successfully.");

            await loadReturns();
        } catch (error) {
            console.error(
                "Reject return error:",
                error
            );

            alert(
                error.response?.data?.error ||
                "Failed to reject return."
            );
        } finally {
            setProcessing(null);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl">
                    <h1 className="mb-2 text-2xl font-bold sm:text-3xl">
                        Return Management
                    </h1>

                    <p className="text-gray-500">
                        Loading return requests...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-6 lg:p-8">

            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            Return Management
                        </h1>

                        <p className="mt-1 text-sm text-gray-500 sm:text-base">
                            Manage customer return requests
                        </p>
                    </div>

                    <div className="w-fit rounded-lg bg-yellow-100 px-4 py-2 font-semibold text-yellow-700">
                        {returns.length} Pending
                    </div>

                </div>


                {/* Empty */}
                {returns.length === 0 ? (
                    <div className="rounded-xl bg-white p-8 text-center shadow sm:p-10">

                        <h2 className="text-lg font-semibold sm:text-xl">
                            No Pending Returns
                        </h2>

                        <p className="mt-2 text-sm text-gray-500 sm:text-base">
                            There are currently no return requests.
                        </p>

                    </div>
                ) : (
                    <>
                        {/* =========================
                            DESKTOP TABLE
                        ========================== */}
                        <div className="hidden overflow-hidden rounded-xl bg-white shadow md:block">

                            <div className="overflow-x-auto">

                                <table className="w-full min-w-[900px]">

                                    <thead className="bg-black text-white">
                                        <tr>

                                            <th className="p-4 text-left">
                                                Return ID
                                            </th>

                                            <th className="p-4 text-left">
                                                Order
                                            </th>

                                            <th className="p-4 text-left">
                                                Reason
                                            </th>

                                            <th className="p-4 text-left">
                                                Status
                                            </th>

                                            <th className="p-4 text-left">
                                                Date
                                            </th>

                                            <th className="p-4 text-left">
                                                Action
                                            </th>

                                        </tr>
                                    </thead>


                                    <tbody>

                                        {returns.map((item) => (

                                            <tr
                                                key={item.id}
                                                className="border-b transition hover:bg-gray-50"
                                            >

                                                <td className="p-4 font-medium">
                                                    #{item.id}
                                                </td>


                                                <td className="p-4">
                                                    <span className="font-medium">
                                                        #
                                                        {item.order_number ||
                                                            item.order}
                                                    </span>
                                                </td>


                                                <td className="max-w-xs p-4">

                                                    <p
                                                        className="truncate"
                                                        title={item.reason}
                                                    >
                                                        {item.reason}
                                                    </p>

                                                </td>


                                                <td className="p-4">

                                                    <span className="inline-flex rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold text-yellow-700">
                                                        {item.status}
                                                    </span>

                                                </td>


                                                <td className="whitespace-nowrap p-4 text-gray-600">

                                                    {item.created_at
                                                        ? new Date(
                                                            item.created_at
                                                        ).toLocaleDateString()
                                                        : "-"
                                                    }

                                                </td>


                                                <td className="p-4">

                                                    <div className="flex gap-2">

                                                        <button
                                                            onClick={() =>
                                                                handleApprove(
                                                                    item.order
                                                                )
                                                            }
                                                            disabled={
                                                                processing ===
                                                                item.order
                                                            }
                                                            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                                                        >
                                                            {processing ===
                                                            item.order
                                                                ? "Processing..."
                                                                : "Approve"
                                                            }
                                                        </button>


                                                        <button
                                                            onClick={() =>
                                                                handleReject(
                                                                    item.order
                                                                )
                                                            }
                                                            disabled={
                                                                processing ===
                                                                item.order
                                                            }
                                                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                                                        >
                                                            Reject
                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        </div>


                        {/* =========================
                            MOBILE CARDS
                        ========================== */}
                        <div className="space-y-4 md:hidden">

                            {returns.map((item) => (

                                <div
                                    key={item.id}
                                    className="rounded-xl bg-white p-4 shadow"
                                >

                                    {/* Top */}
                                    <div className="flex items-start justify-between gap-3">

                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                                Return ID
                                            </p>

                                            <p className="text-lg font-bold">
                                                #{item.id}
                                            </p>
                                        </div>


                                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                                            {item.status}
                                        </span>

                                    </div>


                                    {/* Details */}
                                    <div className="mt-4 space-y-3 border-t pt-4">

                                        <div className="flex justify-between gap-4">

                                            <span className="text-sm text-gray-500">
                                                Order
                                            </span>

                                            <span className="text-right text-sm font-semibold">
                                                #
                                                {item.order_number ||
                                                    item.order}
                                            </span>

                                        </div>


                                        <div className="flex flex-col gap-1">

                                            <span className="text-sm text-gray-500">
                                                Reason
                                            </span>

                                            <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                                                {item.reason || "-"}
                                            </p>

                                        </div>


                                        <div className="flex justify-between gap-4">

                                            <span className="text-sm text-gray-500">
                                                Date
                                            </span>

                                            <span className="text-sm text-gray-700">
                                                {item.created_at
                                                    ? new Date(
                                                        item.created_at
                                                    ).toLocaleDateString()
                                                    : "-"
                                                }
                                            </span>

                                        </div>

                                    </div>


                                    {/* Actions */}
                                    <div className="mt-5 grid grid-cols-2 gap-2">

                                        <button
                                            onClick={() =>
                                                handleApprove(
                                                    item.order
                                                )
                                            }
                                            disabled={
                                                processing ===
                                                item.order
                                            }
                                            className="rounded-lg bg-green-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                                        >
                                            {processing === item.order
                                                ? "Processing..."
                                                : "Approve"
                                            }
                                        </button>


                                        <button
                                            onClick={() =>
                                                handleReject(
                                                    item.order
                                                )
                                            }
                                            disabled={
                                                processing ===
                                                item.order
                                            }
                                            className="rounded-lg bg-red-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                                        >
                                            Reject
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>
                    </>
                )}

            </div>
        </div>
    );
}

