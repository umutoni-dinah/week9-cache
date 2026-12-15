import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchProducts } from "../api/product";
import { productKeys } from "../api/productKeys";
import ProductsPage from "../components/ProductsPage";

const PAGE_SIZE = 12;

export default function LoadMoreProducts() {
  const {
    data,
    isPending,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: productKeys.infinite({ view: "load-more" }),
    queryFn: ({ pageParam, signal }) =>
      fetchProducts({ limit: PAGE_SIZE, skip: pageParam, signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.products.length;
      return nextSkip < lastPage.total ? nextSkip : undefined;
    },
  });

  if (isPending) return <p role="status">Loading products…</p>;

  if (isError) {
    return <p role="alert">Couldn’t load products: {error.message}</p>;
  }

  const products = data.pages.flatMap((page) => page.products);
  const total = data.pages[0].total;

  return (
    <main className="w-full">
      <h1 className="p-4 text-2xl font-bold">Load More Products</h1>

      <p className="px-4" aria-live="polite">
        Loaded {products.length} of {total}
      </p>

      <ProductsPage products={products} />

      <div className="py-4 text-center">
        {isFetchNextPageError && (
          <p role="alert">Couldn’t load more products. Try again.</p>
        )}

        {hasNextPage ? (
          <button
            className="rounded-md bg-green-600 px-4 py-2 text-white disabled:opacity-60"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
          >
            {isFetchingNextPage
              ? "Loading…"
              : isFetchNextPageError
                ? "Retry"
                : "Load more"}
          </button>
        ) : (
          <p>You’ve seen all {total} products.</p>
        )}
      </div>
    </main>
  );
}