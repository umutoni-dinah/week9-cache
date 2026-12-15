import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { fetchProducts } from "../api/product";
import { productKeys } from "../api/productKeys";
import Pagination from "../components/Pagination";
import ProductsPage from "../components/ProductsPage";

const PAGE_SIZE = 12;

export default function NumberedProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const handlePageChange = (nextPage) => {
    const nextParams = new URLSearchParams(searchParams);

    if (nextPage === 1) {
      nextParams.delete("page");
    } else {
      nextParams.set("page", String(nextPage));
    }

    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const {
    data,
    isPending,
    isError,
    error,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useQuery({
    queryKey: productKeys.list({ page, limit: PAGE_SIZE }),
    queryFn: ({ signal }) =>
      fetchProducts({
        limit: PAGE_SIZE,
        skip: (page - 1) * PAGE_SIZE,
        signal,
      }),
    placeholderData: keepPreviousData,
  });

  if (isPending) return <p role="status">Loading products…</p>;

  if (isError) {
    return (
      <p role="alert">
        Couldn’t load products: {error.message}{" "}
        <button onClick={() => refetch()}>Retry</button>
      </p>
    );
  }

  const totalPages = Math.ceil(data.total / PAGE_SIZE);
  const firstProduct = (page - 1) * PAGE_SIZE + 1;
  const lastProduct = Math.min(page * PAGE_SIZE, data.total);

  return (
    <main className="w-full" aria-busy={isFetching}>
      <h1 className="p-4 text-2xl font-bold">Numbered Pagination</h1>

      <p className="px-4" aria-live="polite">
        Showing {firstProduct}–{lastProduct} of {data.total} products
      </p>

      <div className={isPlaceholderData ? "opacity-60" : ""}>
        <ProductsPage products={data.products} />
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        disabled={isPlaceholderData}
      />
    </main>
  );
}