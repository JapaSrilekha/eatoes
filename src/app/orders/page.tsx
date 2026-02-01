import OrdersTable from './orders-table';
import { getOrders } from '@/lib/data';

export default async function OrdersPage({
  searchParams,
}: {
  searchParams?: {
    status?: string;
  };
}) {
  const status = searchParams?.status;

  const orders = await getOrders({ status });

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-4">Order Dashboard</h1>
      <p className="text-muted-foreground mb-6">
        View and manage all incoming and past orders.
      </p>
      <OrdersTable initialOrders={orders} />
    </div>
  );
}
