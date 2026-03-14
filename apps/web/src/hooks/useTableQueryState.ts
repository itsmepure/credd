"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useSearchParams, useRouter } from "next/navigation";

export interface TableQueryStateOptions {
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  sortKeys?: string[];
  defaultSortKey?: string;
  defaultSortOrder?: "asc" | "desc";
}

const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export function useTableQueryState(
  options: TableQueryStateOptions = {}
) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    defaultPageSize = DEFAULT_PAGE_SIZE,
    pageSizeOptions = PAGE_SIZE_OPTIONS,
    sortKeys = [],
    defaultSortKey,
    defaultSortOrder = "asc",
  } = options;

  const setParams = useCallback(
    (updates: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === "" || (typeof value === "number" && value <= 0)) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const q = searchParams.get("q") ?? "";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const pageSize = (() => {
    const ps = parseInt(searchParams.get("pageSize") ?? String(defaultPageSize), 10);
    return pageSizeOptions.includes(ps) ? ps : defaultPageSize;
  })();
  const sort = (searchParams.get("sort") ?? defaultSortKey ?? "") || undefined;
  const order = (searchParams.get("order") ?? defaultSortOrder) as "asc" | "desc";

  const setSearch = useCallback((value: string) => setParams({ q: value || undefined, page: 1 }), [setParams]);
  const setPage = useCallback((p: number) => setParams({ page: p > 0 ? p : 1 }), [setParams]);
  const setPageSize = useCallback((ps: number) => setParams({ pageSize: ps, page: 1 }), [setParams]);
  const setSort = useCallback(
    (key: string | undefined, dir?: "asc" | "desc") => {
      if (!key) {
        setParams({ sort: undefined, order: undefined });
        return;
      }
      setParams({
        sort: sortKeys.includes(key) ? key : undefined,
        order: dir ?? (sort === key && order === "asc" ? "desc" : "asc"),
        page: 1,
      });
    },
    [setParams, sortKeys, sort, order]
  );

  const filters = useMemo(() => {
    const f: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      if (!["q", "page", "pageSize", "sort", "order"].includes(key)) {
        f[key] = value;
      }
    });
    return f;
  }, [searchParams]);

  const setFilter = useCallback(
    (key: string, value: string | undefined) => {
      const next = { ...filters };
      if (value === undefined || value === "") delete next[key];
      else next[key] = value;
      const nextParams: Record<string, string | number | undefined> = {
        page: 1,
        q: q || undefined,
        pageSize,
        sort: sort || undefined,
        order,
      };
      for (const [k, v] of Object.entries(next)) nextParams[k] = v;
      setParams(nextParams);
    },
    [filters, setParams, q, pageSize, sort, order]
  );

  const clearAllFilters = useCallback(() => {
    const next = new URLSearchParams();
    const keep = ["q", "page", "pageSize", "sort", "order"];
    searchParams.forEach((value, key) => {
      if (keep.includes(key)) next.set(key, value);
    });
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const hasActiveFilters = Object.keys(filters).length > 0 || q !== "";

  return {
    q,
    setSearch,
    page,
    setPage,
    pageSize,
    setPageSize,
    pageSizeOptions,
    sort: sort || undefined,
    order,
    setSort,
    filters,
    setFilter,
    clearAllFilters,
    hasActiveFilters,
    setParams,
  };
}
