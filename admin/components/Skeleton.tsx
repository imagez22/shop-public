export function SkeletonBox({ className = "" }: { className?: string }) {
    return <div className={`animate-pulse bg-zinc-200 dark:bg-zinc-700 rounded ${className}`} />;
}

export function TableSkeleton({ rows = 8, cols = 5 }: { rows?: number; cols?: number }) {
    return (
        <div className="p-6 space-y-4">
            {/* Header bar */}
            <div className="flex items-center justify-between mb-6">
                <SkeletonBox className="h-8 w-48" />
                <SkeletonBox className="h-9 w-32" />
            </div>
            {/* Search bar */}
            <SkeletonBox className="h-10 w-full max-w-sm mb-4" />
            {/* Table */}
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden">
                {/* Thead */}
                <div className="flex gap-4 px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700">
                    {Array.from({ length: cols }).map((_, i) => (
                        <SkeletonBox key={i} className="h-4 flex-1" />
                    ))}
                </div>
                {/* Rows */}
                {Array.from({ length: rows }).map((_, r) => (
                    <div
                        key={r}
                        className="flex gap-4 px-4 py-3 border-b last:border-b-0 border-zinc-100 dark:border-zinc-800"
                    >
                        {Array.from({ length: cols }).map((_, c) => (
                            <SkeletonBox key={c} className={`h-4 flex-1 ${c === 0 ? 'max-w-[40px]' : ''}`} />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="space-y-6 p-6">
            {/* Stats cards row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
                        <div className="flex justify-between items-center">
                            <SkeletonBox className="h-4 w-24" />
                            <SkeletonBox className="h-5 w-5 rounded-full" />
                        </div>
                        <SkeletonBox className="h-8 w-32" />
                        <SkeletonBox className="h-3 w-20" />
                    </div>
                ))}
            </div>
            {/* Chart + recent orders */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                <div className="md:col-span-4 rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
                    <SkeletonBox className="h-5 w-32 mb-4" />
                    <SkeletonBox className="h-48 w-full" />
                </div>
                <div className="md:col-span-3 rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 space-y-3">
                    <SkeletonBox className="h-5 w-28 mb-4" />
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex justify-between items-center py-2">
                            <SkeletonBox className="h-4 w-32" />
                            <SkeletonBox className="h-4 w-16" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
