"use client";

export interface SortableThProps {
  children: React.ReactNode;
  sortKey: string;
  currentSort?: string;
  currentOrder?: "asc" | "desc";
  onSort: (key: string, order: "asc" | "desc") => void;
  className?: string;
}

export function SortableTh({
  children,
  sortKey,
  currentSort,
  currentOrder,
  onSort,
  className = "",
}: SortableThProps) {
  const isActive = currentSort === sortKey;
  const nextOrder = isActive && currentOrder === "asc" ? "desc" : "asc";

  return (
    <th
      scope="col"
      className={`px-5 py-3.5 font-medium text-text-muted ${className}`}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey, nextOrder)}
        className="inline-flex items-center gap-1 hover:text-text-primary text-left"
      >
        {children}
        <span className="text-text-muted">
          {isActive ? (currentOrder === "asc" ? "↑" : "↓") : "↕"}
        </span>
      </button>
    </th>
  );
}
