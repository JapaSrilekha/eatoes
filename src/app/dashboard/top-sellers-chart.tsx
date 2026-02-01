'use client';

import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getTopSellingItems } from '@/lib/data';
import { Card, CardContent } from '@/components/ui/card';
import { ChartTooltipContent } from '@/components/ui/chart';

type TopSeller = {
  name: string;
  totalQty: number;
};

export default function TopSellersChart() {
  const [data, setData] = React.useState<TopSeller[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    getTopSellingItems()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
        <div className="h-[350px] w-full flex items-center justify-center">
            <p>Loading chart data...</p>
        </div>
    );
  }

  return (
    <div className="h-[350px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            tickFormatter={(value) => value.slice(0, 15) + (value.length > 15 ? '...' : '')}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            stroke="hsl(var(--muted-foreground))"
            fontSize={12}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted))' }}
            content={<ChartTooltipContent indicator="dot" />}
          />
          <Bar dataKey="totalQty" name="Total Sold" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
