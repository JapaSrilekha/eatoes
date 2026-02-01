export type MenuItemCategory = 'Appetizer' | 'Main Course' | 'Dessert' | 'Beverage';

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: MenuItemCategory;
  price: number;
  ingredients: string[];
  isAvailable: boolean;
  preparationTime: number; // in minutes
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
};

export type OrderStatus = 'Pending' | 'Preparing' | 'Ready' | 'Delivered' | 'Cancelled';

export type OrderItem = {
  menuItem: string; // Corresponds to MenuItem['id']
  menuItemName?: string; // Denormalized for display
  quantity: number;
  price: number; // Price at time of order
};

export type Order = {
  id: string;
  orderNumber: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  customerName: string;
  tableNumber: number;
  createdAt: Date;
  updatedAt: Date;
};
