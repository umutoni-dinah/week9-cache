import { useQuery } from "@tanstack/react-query";
import { categoryQueries } from "../api/productQueries";

export function useFetchCategories() {
  const query = useQuery(categoryQueries.all());

  return {
    ...query,
    status: query.isPending ? "loading" : query.status,
  };
}