import { useQuery } from "@tanstack/react-query";
import { orderQueries } from "../api/productQueries";

export default function OrderStatusWidget() {
  const { data, isPending, isError } = useQuery(
    orderQueries.status("demo-order"),
  );

  return (
    <aside className="m-4 rounded border p-4" aria-live="polite">
      <h2 className="font-bold">Demo order status</h2>
      {isPending && <p>Checking status…</p>}
      {isError && <p role="alert">Could not load order status.</p>}
      {data && <p>Status: {data.status}</p>}
    </aside>
  );
}