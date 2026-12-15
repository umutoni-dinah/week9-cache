import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageButton } from "./ui/PageButton";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { fetchProducts } from "../api/product";
import { productKeys } from "../api/productKeys";

function getPageNumbers(current, total) {
  // e.g. 1 … 4 5 [6] 7 8 … 20
  const pages = new Set([1, total, current - 1, current, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const result = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…")
    result.push(p)
  })
  return result
}

const PAGE_SIZE = 12


export default function Pagination({ page, totalPages, onPageChange, disabled }) { 
    const queryClient = useQueryClient();
    useEffect(() => {
  if (page < totalPages) {
    const nextPage = page + 1;

    queryClient.prefetchQuery({
      queryKey: productKeys.list({ page: nextPage, limit: PAGE_SIZE }),
      queryFn: ({ signal }) =>
        fetchProducts({
          limit: PAGE_SIZE,
          skip: page * PAGE_SIZE,
          signal,
        }),
    });
  }
}, [page, totalPages, queryClient]);
  
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-1">
      <PageButton onClick={() => onPageChange(page - 1)} disabled={page === 1 || disabled} aria-label="Previous page">
        <ChevronLeft  className="m-0 p-0" />
      </PageButton>
      {getPageNumbers(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-2 text-slate-400">…</span>
        ) : (
          <PageButton
            key={p}
            onClick={() => onPageChange(p)}
            disabled={disabled}
            aria-current={p === page ? "page" : undefined}
            className={p === page ? "bg-indigo-600 text-black" : ""}
          >
            {p}
          </PageButton>
        ),
      )}
      <PageButton onClick={() => onPageChange(page + 1)} disabled={page === totalPages || disabled} aria-label="Next page" className="ml-2 cursor-pointer">
        <ChevronRight className="m-0 p-0"/>
      </PageButton>
    </nav>
  )
}
