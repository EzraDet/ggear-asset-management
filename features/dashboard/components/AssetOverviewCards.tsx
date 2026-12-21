"use client";

import {
  Laptop,
  User,
  Package,
  Wrench,
  Trash2,
  type LucideIcon,
} from "lucide-react";

export type AssetOverviewStatus =
  | "all"
  | "assigned"
  | "available"
  | "maintenance"
  | "pending_disposal";

export interface AssetOverviewStats {
  totalAssets: number;
  assigned: number;
  available: number;
  maintenance: number;
  pendingDisposal: number;
}

interface AssetOverviewCardsProps {
  stats: AssetOverviewStats;
  selectedStatus?: AssetOverviewStatus;
  onSelectStatus?: (status: AssetOverviewStatus) => void;
  isLoading?: boolean;
  className?: string;
}

interface OverviewCardConfig {
  key: AssetOverviewStatus;
  label: string;
  valueKey: keyof AssetOverviewStats;
  icon: LucideIcon;
  accentIconClass: string;
  accentValueClass: string;
}

const CARD_CONFIGS: OverviewCardConfig[] = [
  {
    key: "all",
    label: "Total Assets",
    valueKey: "totalAssets",
    icon: Laptop,
    accentIconClass: "text-slate-600",
    accentValueClass: "text-slate-900",
  },
  {
    key: "assigned",
    label: "Assigned",
    valueKey: "assigned",
    icon: User,
    accentIconClass: "text-slate-600",
    accentValueClass: "text-slate-900",
  },
  {
    key: "available",
    label: "Available",
    valueKey: "available",
    icon: Package,
    accentIconClass: "text-slate-600",
    accentValueClass: "text-slate-900",
  },
  {
    key: "maintenance",
    label: "Maintenance",
    valueKey: "maintenance",
    icon: Wrench,
    accentIconClass: "text-slate-600",
    accentValueClass: "text-slate-900",
  },
  {
    key: "pending_disposal",
    label: "Pending Disposal",
    valueKey: "pendingDisposal",
    icon: Trash2,
    accentIconClass: "text-[#E61E5A]",
    accentValueClass: "text-[#E61E5A]",
  },
];

export function AssetOverviewCards({
  stats,
  selectedStatus,
  onSelectStatus,
  isLoading = false,
  className = "",
}: AssetOverviewCardsProps) {
  return (
    <div
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5 ${className}`}
    >
      {CARD_CONFIGS.map((card) => {
        const Icon = card.icon;
        const rawValue = stats[card.valueKey] ?? 0;
        const formattedValue = new Intl.NumberFormat("en-US").format(rawValue);
        const isSelected = selectedStatus === card.key;
        const isInteractive = Boolean(onSelectStatus);

        const cardBody = (
          <>
            <div className="flex h-9 w-9 items-center justify-center">
              <Icon
                className={`h-8 w-8 ${card.accentIconClass}`}
                strokeWidth={1.75}
              />
            </div>

            {isLoading ? (
              <div className="mt-3 h-8 w-20 animate-pulse rounded bg-slate-200" />
            ) : (
              <div
                className={`mt-3 text-3xl font-bold tracking-tight ${card.accentValueClass}`}
              >
                {formattedValue}
              </div>
            )}

            <div className="mt-1.5 text-sm font-medium text-slate-500 sm:text-base">
              {card.label}
            </div>
          </>
        );

        const baseClasses = `flex flex-col items-center justify-center rounded-xl border bg-white px-4 py-6 text-center transition-all ${
          isSelected
            ? "border-[#4272B8] ring-2 ring-[#4272B8]/20"
            : "border-slate-200 hover:border-slate-300"
        }`;

        if (isInteractive) {
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => onSelectStatus?.(card.key)}
              aria-pressed={isSelected}
              className={baseClasses}
            >
              {cardBody}
            </button>
          );
        }

        return (
          <div key={card.key} className={baseClasses}>
            {cardBody}
          </div>
        );
      })}
    </div>
  );
}