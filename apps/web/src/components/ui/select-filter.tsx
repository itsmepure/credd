import type { SelectHTMLAttributes } from "react";

export interface SelectFilterOption {
  value: string;
  label: string;
}

export interface SelectFilterProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  options: SelectFilterOption[];
  placeholder?: string;
}

export function SelectFilter({
  options,
  placeholder = "All",
  className = "",
  ...props
}: SelectFilterProps) {
  return (
    <select
      className={`rounded-input border border-border bg-surface-2 py-2 pl-3 pr-8 text-sm text-text-primary focus:border-accent-primary focus:outline-none focus:ring-1 focus:ring-accent-primary/50 appearance-none bg-[length:12px_12px] bg-[right_0.5rem_center] bg-no-repeat ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%237F8CA8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
      }}
      {...props}
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
