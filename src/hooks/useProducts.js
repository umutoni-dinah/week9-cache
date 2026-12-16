import { useQuery } from "@tanstack/react-query";
import { productQueries } from "../api/productQueries";

export function useProducts({ limit = 12, skip = 0 } = {}) {
  return useQuery(productQueries.list({ limit, skip }));
}