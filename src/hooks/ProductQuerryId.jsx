import { useQuery, useQueryClient } from "@tanstack/react-query";
import LoadingPage from "../pages/LoadingPage";
import ErrorPage from "../pages/ErrorPage";
import { RefreshCcw } from "lucide-react";
import PageDetails from "../components/PageDetails";
import { productKeys } from "../api/productKeys";
import { productQueries } from "../api/productQueries";

export default function ProductQuerryId({ id }) {
  const queryClient = useQueryClient();
  const productListKey = productKeys.list({ limit: 12, skip: 0 });

  const cachedProduct = queryClient
    .getQueryData(productListKey)
    ?.products.find((item) => item.id === Number(id));

  const {
    data: product,
    error,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    ...productQueries.detail(id),
    initialData: cachedProduct,
    initialDataUpdatedAt:
      queryClient.getQueryState(productListKey)?.dataUpdatedAt,
  });

  const {
    data: relatedProducts = [],
    isPending: isRelatedPending,
  } = useQuery(
    productQueries.category(product?.category, {
      enabled: Boolean(product?.category),
      select: (data) =>
        data.products.filter((item) => item.id !== product.id),
    }),
  );

  if (isPending) {
    return (
      <LoadingPage layout="details" title="Loading Products">
        Please wait while we are loading the product.
      </LoadingPage>
    );
  }

  if (isError) {
    return <ErrorPage error={error} refetch={refetch} />;
  }

  return (
    <>
      {isFetching && <RefreshCcw />}
      <PageDetails
        product={product}
        relatedProducts={relatedProducts}
        isRelatedPending={isRelatedPending}
      />
    </>
  );
}