import type { MenuItem, Order, OrderItem } from './definitions';
import { placeholderImages } from './placeholder-images.json';

// --- MENU ITEMS ---
const menuItemsData: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Margherita Pizza', description: 'Classic pizza with tomato, mozzarella, and basil.', category: 'Main Course', price: 12.99, ingredients: ['dough', 'tomato sauce', 'mozzarella', 'basil'], isAvailable: true, preparationTime: 15, imageUrl: placeholderImages[0]?.imageUrl || '' },
  { name: 'Caesar Salad', description: 'Crisp romaine lettuce with Caesar dressing, croutons, and parmesan.', category: 'Appetizer', price: 8.50, ingredients: ['romaine lettuce', 'croutons', 'parmesan cheese', 'caesar dressing'], isAvailable: true, preparationTime: 7, imageUrl: placeholderImages[1]?.imageUrl || '' },
  { name: 'Spaghetti Carbonara', description: 'Pasta with eggs, cheese, pancetta, and pepper.', category: 'Main Course', price: 15.00, ingredients: ['spaghetti', 'eggs', 'pecorino romano', 'pancetta', 'black pepper'], isAvailable: false, preparationTime: 20, imageUrl: placeholderImages[2]?.imageUrl || '' },
  { name: 'Tiramisu', description: 'Coffee-flavoured Italian dessert.', category: 'Dessert', price: 7.00, ingredients: ['ladyfingers', 'eggs', 'sugar', 'coffee', 'mascarpone', 'cocoa powder'], isAvailable: true, preparationTime: 10, imageUrl: placeholderImages[3]?.imageUrl || '' },
  { name: 'Bruschetta', description: 'Grilled bread topped with garlic, olive oil, and tomato.', category: 'Appetizer', price: 6.50, ingredients: ['bread', 'tomato', 'garlic', 'olive oil', 'basil'], isAvailable: true, preparationTime: 8, imageUrl: placeholderImages[4]?.imageUrl || '' },
  { name: 'Lemonade', description: 'Freshly squeezed lemonade.', category: 'Beverage', price: 3.50, ingredients: ['lemons', 'sugar', 'water'], isAvailable: true, preparationTime: 3, imageUrl: placeholderImages[5]?.imageUrl || '' },
  { name: 'Filet Mignon', description: 'Tender beef steak cooked to perfection.', category: 'Main Course', price: 29.99, ingredients: ['beef filet', 'salt', 'pepper', 'butter'], isAvailable: true, preparationTime: 25, imageUrl: placeholderImages[6]?.imageUrl || '' },
  { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with a gooey center.', category: 'Dessert', price: 8.00, ingredients: ['chocolate', 'butter', 'eggs', 'sugar', 'flour'], isAvailable: true, preparationTime: 18, imageUrl: placeholderImages[7]?.imageUrl || '' },
  { name: 'Iced Tea', description: 'Chilled black tea, sweetened or unsweetened.', category: 'Beverage', price: 3.00, ingredients: ['black tea', 'water', 'ice'], isAvailable: true, preparationTime: 2, imageUrl: placeholderImages[8]?.imageUrl || '' },
  { name: 'Chicken Wings', description: 'Spicy buffalo chicken wings with blue cheese dip.', category: 'Appetizer', price: 11.00, ingredients: ['chicken wings', 'hot sauce', 'butter', 'vinegar'], isAvailable: true, preparationTime: 22, imageUrl: placeholderImages[9]?.imageUrl || '' },
];

export const menuItems: MenuItem[] = menuItemsData.map((item, index) => ({
  ...item,
  id: `menu_${index + 1}`,
  createdAt: new Date(),
  updatedAt: new Date(),
}));

// --- ORDERS ---
const generateOrderItems = (count: number): OrderItem[] => {
  const items: OrderItem[] = [];
  const usedIndexes: number[] = [];
  for (let i = 0; i < count; i++) {
    let itemIndex = Math.floor(Math.random() * menuItems.length);
    while (usedIndexes.includes(itemIndex)) {
      itemIndex = Math.floor(Math.random() * menuItems.length);
    }
    usedIndexes.push(itemIndex);
    const menuItem = menuItems[itemIndex];
    items.push({
      menuItem: menuItem.id,
      menuItemName: menuItem.name,
      quantity: Math.floor(Math.random() * 3) + 1,
      price: menuItem.price,
    });
  }
  return items;
};

const ordersData: Omit<Order, 'id' | 'orderNumber' | 'totalAmount' | 'createdAt' | 'updatedAt'>[] = [
  { customerName: 'Alice', tableNumber: 5, status: 'Delivered', items: generateOrderItems(2) },
  { customerName: 'Bob', tableNumber: 2, status: 'Ready', items: generateOrderItems(3) },
  { customerName: 'Charlie', tableNumber: 8, status: 'Preparing', items: generateOrderItems(1) },
  { customerName: 'David', tableNumber: 3, status: 'Pending', items: generateOrderItems(4) },
  { customerName: 'Eve', tableNumber: 1, status: 'Cancelled', items: generateOrderItems(2) },
  { customerName: 'Frank', tableNumber: 7, status: 'Delivered', items: generateOrderItems(1) },
  { customerName: 'Grace', tableNumber: 4, status: 'Pending', items: generateOrderItems(3) },
  { customerName: 'Heidi', tableNumber: 6, status: 'Preparing', items: generateOrderItems(2) },
  { customerName: 'Ivan', tableNumber: 9, status: 'Ready', items: generateOrderItems(2) },
  { customerName: 'Judy', tableNumber: 10, status: 'Delivered', items: generateOrderItems(3) },
];

export const orders: Order[] = ordersData.map((order, index) => ({
  ...order,
  id: `order_${index + 1}`,
  orderNumber: (1001 + index).toString(),
  totalAmount: order.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  createdAt: new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000), // Random time in last 10 days
  updatedAt: new Date(),
}));

// --- SIMULATED API/DB CALLS ---

export async function getMenuItems(filters: { category?: string; availability?: boolean; query?: string; sortBy?: string }): Promise<MenuItem[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  let filteredItems = menuItems;

  if (filters.category) {
    filteredItems = filteredItems.filter(item => item.category === filters.category);
  }

  if (filters.availability !== undefined) {
    filteredItems = filteredItems.filter(item => item.isAvailable === filters.availability);
  }

  if (filters.query) {
    const lowercasedQuery = filters.query.toLowerCase();
    filteredItems = filteredItems.filter(item =>
      item.name.toLowerCase().includes(lowercasedQuery) ||
      item.ingredients.some(ing => ing.toLowerCase().includes(lowercasedQuery))
    );
  }

  // Create a mutable copy for sorting
  const sortableItems = [...filteredItems];

  // Sorting logic
  const sortBy = filters.sortBy || 'name-asc'; // Default sort
  const [key, order] = sortBy.split('-');

  sortableItems.sort((a, b) => {
    let valA, valB;

    switch (key) {
      case 'name':
        valA = a.name.toLowerCase();
        valB = b.name.toLowerCase();
        break;
      case 'price':
        valA = a.price;
        valB = b.price;
        break;
      case 'updatedAt':
        valA = a.updatedAt.getTime();
        valB = b.updatedAt.getTime();
        break;
      default:
        return 0;
    }

    if (valA < valB) {
      return order === 'asc' ? -1 : 1;
    }
    if (valA > valB) {
      return order === 'asc' ? 1 : -1;
    }
    return 0;
  });

  return sortableItems;
}

export async function getOrders(filters: { status?: string }): Promise<Order[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  if (filters.status) {
    return orders.filter(order => order.status === filters.status);
  }

  return orders;
}

export async function getTopSellingItems() {
  // Simulate network delay and aggregation
  await new Promise(resolve => setTimeout(resolve, 500));

  const itemCounts = new Map<string, { name: string; totalQty: number }>();

  orders.forEach(order => {
    if (order.status !== 'Cancelled') {
      order.items.forEach(item => {
        const menuItem = menuItems.find(mi => mi.id === item.menuItem);
        if (menuItem) {
          const existing = itemCounts.get(item.menuItem);
          if (existing) {
            existing.totalQty += item.quantity;
          } else {
            itemCounts.set(item.menuItem, { name: menuItem.name, totalQty: item.quantity });
          }
        }
      });
    }
  });

  return Array.from(itemCounts.values())
    .sort((a, b) => b.totalQty - a.totalQty)
    .slice(0, 5);
}
