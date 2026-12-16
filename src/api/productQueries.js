import { queryOptions } from "@tanstack/react-query";
import {
  fetchCategories,
  fetchProduct,
  fetchProducts,
} from "./product";
import { categoryKeys, productKeys } from "./productKeys";

const fiveMinutes = 5 * 60 * 1000;
const oneHour = 60 * 60 * 1000;
const oneDay = 24 * 60 * 60 * 1000;

export const productQueries = {
  list: ({ limit = 12, skip = 0 } = {}) =>
    queryOptions({
      queryKey: productKeys.list({ limit, skip }),
      queryFn: ({ signal }) => fetchProducts({ limit, skip, signal }),
      staleTime: 30_000,
      gcTime: fiveMinutes,
    }),

  detail: (id) =>
    queryOptions({
      queryKey: productKeys.detail(id),
      queryFn: ({ signal }) => fetchProduct(id, { signal }),
      staleTime: 30_000,
      gcTime: fiveMinutes,
    }),

  category: (name, options = {}) =>
    queryOptions({
      queryKey: productKeys.category(name),
      queryFn: ({ signal }) =>
        fetchProducts({ category: name, limit: 12, signal }),
      staleTime: 30_000,
      gcTime: fiveMinutes,
      ...options,
    }),

  infinite: () =>
    queryOptions({
      queryKey: productKeys.infinite({ view: "load-more" }),
      queryFn: ({ pageParam = 0, signal }) =>
        fetchProducts({ limit: 12, skip: pageParam, signal }),
      initialPageParam: 0,
      getNextPageParam: (lastPage) => {
        const nextSkip = lastPage.skip + lastPage.products.length;
        return nextSkip < lastPage.total ? nextSkip : undefined;
      },
      staleTime: 30_000,
      gcTime: fiveMinutes,
    }),
};

export const categoryQueries = {
  all: () =>
    queryOptions({
      queryKey: categoryKeys.all,
      queryFn: ({ signal }) => fetchCategories({ signal }),
      staleTime: oneHour,
      gcTime: oneDay,
    }),
};

const orderStatusById = new Map();

export const orderQueries = {
  status: (orderId) =>
    queryOptions({
      queryKey: ["orders", orderId, "status"],
      queryFn: async () => {
        const current = orderStatusById.get(orderId) ?? 0;
        const statuses = ["processing", "shipped", "delivered"];
        const status = statuses[Math.min(current, statuses.length - 1)];

        orderStatusById.set(orderId, current + 1);
        return { status };
      },
      refetchInterval: (query) =>
        query.state.data?.status === "delivered" ? false : 5_000,
      refetchIntervalInBackground: false,
      staleTime: 0,
      gcTime: fiveMinutes,
    }),
};