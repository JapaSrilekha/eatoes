'use client';

import * as React from 'react';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDebounce } from '@/hooks/use-debounce';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import type { MenuItem, MenuItemCategory } from '@/lib/definitions';
import { updateMenuItemAvailability } from '@/lib/actions';
import { Edit, PlusCircle, Search, Trash2, ShoppingCart } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import CreateOrderDialog from './create-order-dialog';

const categories: MenuItemCategory[] = [
  'Appetizer',
  'Main Course',
  'Dessert',
  'Beverage',
];

export default function MenuTable({ initialMenuItems }: { initialMenuItems: MenuItem[] }) {
  const [menuItems, setMenuItems] = React.useState<MenuItem[]>(initialMenuItems);
  const [searchTerm, setSearchTerm] = React.useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [selectedItems, setSelectedItems] = React.useState<MenuItem[]>([]);
  const [isOrderDialogOpen, setOrderDialogOpen] = React.useState(false);

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const { toast } = useToast();

  React.useEffect(() => {
    setMenuItems(initialMenuItems);
    // Clear selection when filters or search change
    setSelectedItems([]);
  }, [initialMenuItems]);

  React.useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (debouncedSearchTerm) {
      params.set('query', debouncedSearchTerm);
    } else {
      params.delete('query');
    }
    replace(`${pathname}?${params.toString()}`);
  }, [debouncedSearchTerm, pathname, replace, searchParams]);

  const handleFilterChange = (type: 'category' | 'availability' | 'sortBy', value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value && value !== 'all') {
      params.set(type, value);
    } else {
      params.delete(type);
    }
    replace(`${pathname}?${params.toString()}`);
  };

  const handleAvailabilityToggle = async (item: MenuItem) => {
    const originalItems = [...menuItems];
    const newStatus = !item.isAvailable;

    // Optimistic UI update
    setMenuItems((currentItems) =>
      currentItems.map((i) =>
        i.id === item.id ? { ...i, isAvailable: newStatus } : i
      )
    );

    const result = await updateMenuItemAvailability(item.id, newStatus);

    if (!result.success) {
      // Rollback on failure
      setMenuItems(originalItems);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: result.message,
      });
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(menuItems);
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (item: MenuItem, checked: boolean) => {
    if (checked) {
      setSelectedItems((prev) => [...prev, item]);
    } else {
      setSelectedItems((prev) => prev.filter((i) => i.id !== item.id));
    }
  };

  const isAllSelected = selectedItems.length > 0 && selectedItems.length === menuItems.length;

  return (
    <>
      <CreateOrderDialog 
        isOpen={isOrderDialogOpen}
        onOpenChange={setOrderDialogOpen}
        selectedItems={selectedItems}
        onOrderCreated={() => {
          setOrderDialogOpen(false);
          setSelectedItems([]);
        }}
      />
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-2 justify-between">
          <div className="relative flex-1 md:grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by name or ingredient..."
              className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[320px]"
              onChange={(e) => setSearchTerm(e.target.value)}
              defaultValue={searchParams.get('query')?.toString()}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Select onValueChange={(value) => handleFilterChange('category', value)} defaultValue={searchParams.get('category') || 'all'}>
              <SelectTrigger className="w-full md:w-[160px]">
                <SelectValue placeholder="Filter by Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select onValueChange={(value) => handleFilterChange('availability', value)} defaultValue={searchParams.get('availability') || 'all'}>
              <SelectTrigger className="w-full md:w-[160px]">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="true">Available</SelectItem>
                <SelectItem value="false">Unavailable</SelectItem>
              </SelectContent>
            </Select>
            <Select onValueChange={(value) => handleFilterChange('sortBy', value)} defaultValue={searchParams.get('sortBy') || 'name-asc'}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                <SelectItem value="price-asc">Price (Low to High)</SelectItem>
                <SelectItem value="price-desc">Price (High to Low)</SelectItem>
                <SelectItem value="updatedAt-desc">Recently Updated</SelectItem>
              </SelectContent>
            </Select>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
            <Button 
                onClick={() => setOrderDialogOpen(true)}
                disabled={selectedItems.length === 0}
                variant="outline"
            >
              <ShoppingCart className="mr-2 h-4 w-4" /> 
              Create Order ({selectedItems.length})
            </Button>
          </div>
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="hidden w-[100px] sm:table-cell">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="hidden md:table-cell">Price</TableHead>
                <TableHead>Availability</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menuItems.length > 0 ? (
                menuItems.map((item) => (
                  <TableRow key={item.id} data-state={selectedItems.find(i => i.id === item.id) ? "selected" : "unselected"}>
                    <TableCell>
                      <Checkbox
                        checked={!!selectedItems.find(i => i.id === item.id)}
                        onCheckedChange={(checked) => handleSelectItem(item, Boolean(checked))}
                        aria-label="Select row"
                      />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Image
                        alt={item.name}
                        data-ai-hint="food meal"
                        className="aspect-square rounded-md object-cover"
                        height="64"
                        src={item.imageUrl || '/placeholder.svg'}
                        width="64"
                      />
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.category}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      ${item.price.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={item.isAvailable}
                        onCheckedChange={() => handleAvailabilityToggle(item)}
                        aria-label="Toggle availability"
                      />
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                  <span className="sr-only">Open menu</span>
                                  <Edit className="h-4 w-4" />
                              </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                  <Edit className="mr-2 h-4 w-4" />
                                  <span>Edit</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  <span>Delete</span>
                              </DropdownMenuItem>
                          </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No menu items found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
}