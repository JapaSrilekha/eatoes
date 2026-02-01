'use client';

import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
import { getTopSellingItems } from '@/lib/data';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

type TopSeller = {
  name: string;
  totalQty: number;
};

const chartConfig = {
  totalQty: {
    label: 'Total Sold',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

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
    <ChartContainer config={chartConfig} className="h-[350px] w-full">
        <BarChart accessibilityLayer data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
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
          <ChartTooltip
            cursor={{ fill: 'hsl(var(--muted))' }}
            content={<ChartTooltipContent indicator="dot" />}
          />
          <Bar dataKey="totalQty" fill="var(--color-totalQty)" radius={[4, 4, 0, 0]} />
        </BarChart>
    </ChartContainer>
  );
}
