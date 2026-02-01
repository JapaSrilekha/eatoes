'use server';

import { revalidatePath } from 'next/cache';
import { menuItems, orders } from './data';
import type { Order, OrderStatus, OrderItem } from './definitions';

// Simulate a database update with a random chance of failure
export async function updateMenuItemAvailability(
  itemId: string,
  isAvailable: boolean
): Promise<{ success: boolean; message: string }> {
  console.log(`Updating item ${itemId} to available: ${isAvailable}`);

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // 20% chance of failure to test optimistic UI rollback
  if (Math.random() < 0.2) {
    console.error(`Failed to update item ${itemId} in the "database".`);
    return {
      success: false,
      message: 'Database update failed. Please try again.',
    };
  }

  const itemIndex = menuItems.findIndex((item) => item.id === itemId);
  if (itemIndex > -1) {
    menuItems[itemIndex].isAvailable = isAvailable;
    menuItems[itemIndex].updatedAt = new Date();
    revalidatePath('/menu');
    return { success: true, message: 'Availability updated successfully.' };
  }

  return { success: false, message: 'Menu item not found.' };
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ success: boolean, message: string }> {
  console.log(`Updating order ${orderId} to status: ${status}`);

  await new Promise((resolve) => setTimeout(resolve, 500));

  // In a real app, you'd update this in your database.
  // For this mock, we'll just log it and revalidate.

  revalidatePath('/orders');
  return { success: true, message: 'Order status updated.' };
}

export async function createOrder(
  newOrderData: { customerName: string; tableNumber: number; items: OrderItem[]; totalAmount: number; }
): Promise<{ success: boolean; message?: string }> {
  try {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newOrder: Order = {
      id: `order_${Date.now()}`,
      orderNumber: (orders.length + 1001).toString(),
      status: 'Pending',
      createdAt: new Date(),
      updatedAt: new Date(),
      customerName: newOrderData.customerName,
      tableNumber: newOrderData.tableNumber,
      items: newOrderData.items,
      totalAmount: newOrderData.totalAmount,
    };

    // In a real app, you would save this to your database.
    // For our mock data, we'll add it to the array.
    orders.unshift(newOrder);

    revalidatePath('/orders');
    revalidatePath('/'); // For dashboard stats

    return { success: true };
  } catch (error) {
    console.error('Failed to create order:', error);
    return { success: false, message: 'An internal error occurred while creating the order.' };
  }
}