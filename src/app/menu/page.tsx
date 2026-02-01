import MenuTable from './menu-table';
import { getMenuItems } from '@/lib/data';

export default async function MenuPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    category?: string;
    availability?: string;
    sortBy?: string;
  };
}) {
  const query = searchParams?.query || '';
  const category = searchParams?.category;
  const availability = searchParams?.availability === 'true' ? true : searchParams?.availability === 'false' ? false : undefined;
  const sortBy = searchParams?.sortBy;

  const menuItems = await getMenuItems({ query, category, availability, sortBy });

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-4">Menu Management</h1>
      <p className="text-muted-foreground mb-6">
        Here you can add, edit, and manage all the items on your restaurant's menu.
      </p>
      <MenuTable initialMenuItems={menuItems} />
    </div>
  );
}
