'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { MenuItem, OrderItem } from '@/lib/definitions';
import { createOrder } from '@/lib/actions';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MinusCircle, PlusCircle, Trash2 } from 'lucide-react';

const orderSchema = z.object({
  customerName: z.string().min(2, { message: 'Customer name must be at least 2 characters.' }),
  tableNumber: z.coerce.number().int().positive({ message: 'Table number must be a positive number.' }),
});

type OrderFormValues = z.infer<typeof orderSchema>;

interface CreateOrderDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  selectedItems: MenuItem[];
  onOrderCreated: () => void;
}

export default function CreateOrderDialog({
  isOpen,
  onOpenChange,
  selectedItems,
  onOrderCreated,
}: CreateOrderDialogProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [orderItems, setOrderItems] = React.useState<OrderItem[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerName: '',
      tableNumber: undefined,
    },
  });

  React.useEffect(() => {
    if (isOpen) {
      setOrderItems(
        selectedItems.map((item) => ({
          menuItem: item.id,
          menuItemName: item.name,
          quantity: 1,
          price: item.price,
        }))
      );
      form.reset();
    }
  }, [isOpen, selectedItems, form]);

  const handleQuantityChange = (itemId: string, delta: number) => {
    setOrderItems((currentItems) =>
      currentItems
        .map((item) => {
          if (item.menuItem === itemId) {
            return { ...item, quantity: Math.max(0, item.quantity + delta) };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };
  
  const totalAmount = React.useMemo(() => {
    return orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [orderItems]);

  const onSubmit = async (data: OrderFormValues) => {
    setIsSubmitting(true);
    const result = await createOrder({
      ...data,
      items: orderItems,
      totalAmount,
    });

    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Order Created',
        description: `Order for ${data.customerName} has been successfully created.`,
      });
      onOrderCreated();
      router.push('/orders');
    } else {
      toast({
        variant: 'destructive',
        title: 'Failed to Create Order',
        description: result.message || 'An unexpected error occurred.',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogDescription>
            Fill in the customer details and confirm the items for the new order.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Customer Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tableNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Table Number</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="5" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-2">
                <h4 className="text-sm font-medium">Order Items</h4>
                <ScrollArea className="h-[200px] w-full rounded-md border p-2">
                    {orderItems.length > 0 ? (
                        <div className="space-y-2">
                        {orderItems.map((item) => (
                            <div key={item.menuItem} className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">{item.menuItemName}</p>
                                <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button type="button" variant="outline" size="icon" className="h-6 w-6" onClick={() => handleQuantityChange(item.menuItem, -1)}>
                                    <MinusCircle className="h-4 w-4" />
                                </Button>
                                <span className="w-6 text-center">{item.quantity}</span>
                                <Button type="button" variant="outline" size="icon" className="h-6 w-6" onClick={() => handleQuantityChange(item.menuItem, 1)}>
                                    <PlusCircle className="h-4 w-4" />
                                </Button>
                                <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={() => handleQuantityChange(item.menuItem, -item.quantity)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                            </div>
                        ))}
                        </div>
                    ) : (
                        <p className="text-center text-sm text-muted-foreground">No items selected.</p>
                    )}
                </ScrollArea>
            </div>
            
            <div className="text-right font-semibold text-lg">
                Total: ${totalAmount.toFixed(2)}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting || orderItems.length === 0}>
                {isSubmitting ? 'Creating Order...' : 'Create Order'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}