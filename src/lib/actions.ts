'use server';

import { revalidatePath } from 'next/cache';
import { menuItems } from './data';
import type { Order, OrderStatus } from './definitions';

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
