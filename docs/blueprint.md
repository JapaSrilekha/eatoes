# **App Name**: Eatoes Admin

## Core Features:

- Menu Management: Enable CRUD operations for menu items (name, description, category, price, ingredients, availability, preparation time, image URL).
- Order Management: List orders, filter by status, and update order status.
- Search and Filter Menu Items: Allow searching menu items by name or ingredients with debouncing.
- Availability Toggle with Optimistic UI: Instantly update the UI when toggling menu item availability and revert if the API call fails. Toast notifications inform users of the state of persistence.
- Top Sellers Analytics: Use MongoDB aggregation to identify and display the top 5 selling menu items.
- Database: All persistent data (such as restaurants, users and reviews) are stored in Firestore.
- Route Guarding: Employ access control and route-level authorization. User roles include those who can modify and view data.

## Style Guidelines:

- Primary color: Deep Green (#386641) to symbolize freshness, growth, and a connection to natural ingredients and a sense of well-being.
- Background color: Light beige (#F5F5DC) to provide a clean, neutral backdrop that enhances readability and complements the primary color.
- Accent color: Mustard yellow (#FFD43B) to draw attention to important actions, updates, or status changes in the order management system.
- Body and headline font: 'Inter', a sans-serif font for a modern, neutral, and machined look to provide excellent readability for both headings and body text, enhancing the user experience in data-rich dashboard environments.
- Use clear, consistent icons from Lucide to represent menu categories, order statuses, and actions (edit, delete, etc.).
- Responsive layout using Tailwind CSS, with a sidebar for navigation and a main content area for data display.
- Subtle animations (e.g., fade-in, slide-in) when loading data or toggling availability to provide a smooth user experience.