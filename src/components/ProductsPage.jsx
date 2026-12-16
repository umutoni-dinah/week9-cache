import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import ProductCardSkeleton from "./ProductCardSkeleton";
import { api } from "../api/client";

function updateFavourite(data, productId, isFavourite) {
  if (!data) return data;

  // Standard product-list response
  if (Array.isArray(data.products)) {
    return {
      ...data,
      products: data.products.map((product) =>
        product.id === productId ? { ...product, isFavourite } : product,
      ),
    };
  }

  // Infinite-query response
  if (Array.isArray(data.pages)) {
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        products: page.products.map((product) =>
          product.id === productId ? { ...product, isFavourite } : product,
        ),
      })),
    };
  }

  // Product-detail response
  if (data.id === productId) {
    return { ...data, isFavourite };
  }

  return data;
}

export default function ProductsPage({ products, skeletonCount = 0 }) {
  const queryClient = useQueryClient();
  const items = Array.isArray(products) ? products : (products?.products ?? []);

  const favouriteMutation = useMutation({
    networkMode: "always",
    retry: 0,
    mutationFn: async ({ productId, isFavourite }) => {
      const { data } = await api.patch(`/products/${productId}`, {
        isFavourite,
      });
      return data;
    },

    onMutate: async ({ productId, isFavourite }) => {
      await queryClient.cancelQueries({ queryKey: ["products"] });

      const previousQueries = queryClient.getQueriesData({
        queryKey: ["products"],
      });

      previousQueries.forEach(([queryKey, oldData]) => {
        queryClient.setQueryData(
          queryKey,
          updateFavourite(oldData, productId, isFavourite),
        );
      });

      return { previousQueries };
    },

    onError: (_error, _variables, context) => {
      context?.previousQueries?.forEach(([queryKey, oldData]) => {
        queryClient.setQueryData(queryKey, oldData);
      });
    },

    onSettled: () => {
      // Mark product data stale without refetching the demo API,
      // which does not persist the custom favourite field.
      queryClient.invalidateQueries({
        queryKey: ["products"],
        refetchType: "none",
      });
    },
  });

  return (
    <div className="w-full p-4 min-h-screen flex flex-col items-center">
      <section className="w-full max-w-7xl justify-center items-center">
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4 h-full w-full">
          {items.map((product) => {
            const isFavourite = Boolean(product.isFavourite);

            return (
              <li
                className="bg-gray-100 p-4 rounded-md shadow-md"
                key={product.id}
              >
                <img
                  src={product.Thumbnail || product.images?.[0]}
                  alt={product.title}
                  className="w-full h-48 object-cover rounded-md mb-2"
                />

                <div className="flex items-center justify-between gap-2">
                  <Link
                    to={`/products/${product.id}`}
                    className="text-lg font-bold hover:text-green-500"
                  >
                    {product.title}
                  </Link>
                  <button
                    type="button"
                    aria-label={
                      isFavourite
                        ? `Remove ${product.title} from favourites`
                        : `Add ${product.title} to favourites`
                    }
                    aria-pressed={isFavourite}
                    disabled={favouriteMutation.isPending}
                    onClick={() =>
                      favouriteMutation.mutate({
                        productId: product.id,
                        isFavourite: !isFavourite,
                      })
                    }
                    className="text-2xl text-red-600 disabled:opacity-50"
                  >
                    {isFavourite ? "♥" : "♡"}
                  </button>
                </div>

                <h3 className="text-sm line-clamp-3">{product.description}</h3>
                <p>{product.category}</p>

                <div className="flex items-center justify-between mt-2">
                  <p>
                    <span className="text-gray-500 line-through">
                      ${product.price}
                    </span>
                    <span className="text-green-500 font-bold ml-2">
                      ${product.discountPercentage}
                    </span>
                  </p>
                  <span className="text-gray-500">
                    Rating: {product.rating}
                  </span>
                </div>
              </li>
            );
          })}

          {Array.from({ length: skeletonCount }, (_, index) => (
            <ProductCardSkeleton key={`skeleton-${index}`} />
          ))}
        </ul>
      </section>
    </div>
  );
}
