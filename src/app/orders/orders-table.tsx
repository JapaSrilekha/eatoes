'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal } from 'lucide-react';
import type { Order, OrderStatus } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { updateOrderStatus } from '@/lib/actions';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

const statuses: OrderStatus[] = [
  'Pending',
  'Preparing',
  'Ready',
  'Delivered',
  'Cancelled',
];

const getStatusBadgeVariant = (status: OrderStatus) => {
  switch (status) {
    case 'Pending':
      return 'default';
    case 'Preparing':
      return 'secondary';
    case 'Ready':
      return 'destructive';
    case 'Delivered':
      return 'outline';
    case 'Cancelled':
      return 'destructive';
    default:
      return 'default';
  }
};

export default function OrdersTable({ initialOrders }: { initialOrders: Order[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const { toast } = useToast();

  const handleFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      params.set('status', value);
    } else {
      params.delete('status');
    }
    replace(`${pathname}?${params.toString()}`);
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    const result = await updateOrderStatus(orderId, newStatus);
    if (result.success) {
      toast({
        title: 'Status Updated',
        description: `Order status changed to ${newStatus}.`,
      });
      // In a real app, you might want to refetch or manually update state
      // For this scaffold, we rely on Next.js revalidation
      replace(pathname + '?' + searchParams.toString());
    } else {
        toast({
            variant: 'destructive',
            title: 'Update Failed',
            description: result.message,
        });
    }
  };

  return (
    <div className="space-y-4">
        <div className="flex items-center gap-2">
            <Select onValueChange={handleFilterChange} defaultValue={searchParams.get('status') || 'all'}>
                <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {statuses.map((status) => (
                    <SelectItem key={status} value={status}>
                    {status}
                    </SelectItem>
                ))}
                </SelectContent>
            </Select>
        </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">Order #</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Table</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-[50px]">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialOrders.length > 0 ? (
              initialOrders.map((order) => (
                <Collapsible asChild key={order.id}>
                    <>
                    <TableRow>
                        <TableCell className="font-medium">{order.orderNumber}</TableCell>
                        <TableCell>{order.customerName}</TableCell>
                        <TableCell>
                        <Badge variant={getStatusBadgeVariant(order.status)}>
                            {order.status}
                        </Badge>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">#{order.tableNumber}</TableCell>
                        <TableCell className="text-right">${order.totalAmount.toFixed(2)}</TableCell>
                        <TableCell>
                            <CollapsibleTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </CollapsibleTrigger>
                        </TableCell>
                    </TableRow>
                    <CollapsibleContent asChild>
                        <tr className="bg-muted/50">
                            <TableCell colSpan={6} className="p-0">
                                <div className='p-4'>
                                    <h4 className='font-semibold mb-2'>Order Items</h4>
                                    <ul className='space-y-1 text-sm text-muted-foreground'>
                                        {order.items.map(item => (
                                            <li key={item.menuItem} className='flex justify-between'>
                                                <span>{item.quantity}x {item.menuItemName}</span>
                                                <span>${(item.price * item.quantity).toFixed(2)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" size="sm" className="mt-4">Change Status</Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuLabel>Set Status</DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            {statuses.map(status => (
                                                <DropdownMenuItem key={status} onSelect={() => handleStatusChange(order.id, status)}>
                                                    {status}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </TableCell>
                        </tr>
                    </CollapsibleContent>
                    </>
                </Collapsible>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No orders found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
