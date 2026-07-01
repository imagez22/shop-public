
import { Order } from "@/lib/api";

interface RecentOrdersProps {
    orders: Order[];
}

export function RecentOrders({ orders }: RecentOrdersProps) {
    return (
        <div className="rounded-xl border bg-white shadow-sm dark:bg-zinc-900 dark:border-zinc-800">
            <div className="p-6">
                <h3 className="font-semibold text-zinc-900 dark:text-white">
                    Recent Orders
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Latest transactions from your store.
                </p>
            </div>
            <div className="p-6 pt-0">
                <div className="space-y-8">
                    {orders.length === 0 && (
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">No orders yet.</p>
                    )}
                    {orders.slice(0, 5).map((order) => {
                        const uid = order.firebaseUserId || order.userId || "—";
                        const initials = uid.replace(/[^a-zA-Z0-9]/g, "").substring(0, 2).toUpperCase() || "??";
                        return (
                            <div key={order.id} className="flex items-center">
                                <div className="h-9 w-9 rounded-full bg-zinc-100 flex items-center justify-center text-xs font-medium dark:bg-zinc-800">
                                    {initials}
                                </div>
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none text-zinc-900 dark:text-white">
                                        {order.orderNumber ? `#${order.orderNumber}` : order.id.slice(0, 8)}
                                    </p>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 capitalize">
                                        {order.status}
                                    </p>
                                </div>
                                <div className="ml-auto font-medium text-zinc-900 dark:text-white">
                                    GH₵{Number(order.totalAmount).toFixed(2)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
