"use client";

import { useEffect, useState } from "react";
import {
  DollarSign,
  CreditCard,
  Activity,
  Users,
  ExternalLink,
  Package,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { OverviewChart } from "@/components/OverviewChart";
import { RecentOrders } from "@/components/RecentOrders";
import { StatsCard } from "@/components/StatsCard";
import { AIInsights } from "@/components/AIInsights";
import { api, Order } from "@/lib/api";
import { DashboardSkeleton } from "@/components/Skeleton";

export default function Home() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState<{ name: string; total: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      // Use allSettled so a failing stats/orders call doesn't blank the whole page
      const [statsResult, ordersResult, monthlyResult] = await Promise.allSettled([
        api.getStats(),
        api.getOrders(),
        api.getMonthlyRevenue(),
      ]);
      if (statsResult.status === "fulfilled") setStats(statsResult.value);
      else console.error("Stats error:", statsResult.reason);
      if (ordersResult.status === "fulfilled") setOrders(ordersResult.value);
      else console.error("Orders error:", ordersResult.reason);
      if (monthlyResult.status === "fulfilled") setMonthlyRevenue(monthlyResult.value);
      else console.error("Monthly revenue error:", monthlyResult.reason);
      setLoading(false);
    };
    fetchData();
  }, []);

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
          DWENS Dashboard
        </h2>
        <div className="flex items-center gap-3">
          <Link
            href="/inventory"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <Package className="h-4 w-4" />
            Inventory
          </Link>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            <ShoppingCart className="h-4 w-4" />
            Track Orders
          </Link>
          <a
            href="https://shop-5048b.web.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
          >
            <ExternalLink className="h-4 w-4" />
            View Store
          </a>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Revenue" value={`GH₵${stats.totalRevenue.toFixed(2)}`} icon={DollarSign} description="Total earnings" />
        <StatsCard title="Total Orders" value={stats.totalOrders.toString()} icon={CreditCard} description="Total orders placed" />
        <StatsCard title="Total Products" value={stats.totalProducts.toString()} icon={Activity} description="Products in inventory" />
        <StatsCard title="Total Users" value={stats.totalUsers.toString()} icon={Users} description="Registered users" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          <OverviewChart data={monthlyRevenue} />
        </div>
        <div className="col-span-3">
          <RecentOrders orders={orders} />
        </div>
      </div>

      {/* AI Insights */}
      <AIInsights stats={stats} type="dashboard" />
    </div>
  );
}
