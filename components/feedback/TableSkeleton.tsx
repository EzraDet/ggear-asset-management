"use client";

interface TableSkeletonProps {
  columns?: number;
  rows?: number;
  showHeader?: boolean;
  className?: string;
}

export function TableSkeleton({
  columns = 4,
  rows = 5,
  showHeader = true,
  className = "",
}: TableSkeletonProps) {
  const safeColumns = Math.max(1, columns);
  const safeRows = Math.max(1, rows);

  return (
    <div
      role="status"
      aria-label="Loading table data"
      className={`overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          {showHeader && (
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                {Array.from({ length: safeColumns }).map((_, colIndex) => (
                  <th key={colIndex} className="px-4 py-3.5">
                    <div
                      className={`h-3.5 animate-pulse rounded bg-slate-200 ${
                        colIndex === 0 ? "w-24" : "w-32"
                      }`}
                    />
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-slate-200">
            {Array.from({ length: safeRows }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: safeColumns }).map((_, colIndex) => (
                  <td key={colIndex} className="px-4 py-4">
                    <div
                      className={`h-4 animate-pulse rounded bg-slate-100 ${
                        colIndex === 0
                          ? "w-24"
                          : colIndex === safeColumns - 1
                            ? "w-20"
                            : "w-40"
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}