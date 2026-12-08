'use client';

import React from 'react';
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  ResponsiveContainer,
  Cell,
  LabelList,
  Pie,
  PieChart as RePieChart
} from 'recharts';
import { 
  ChartConfig, 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent
} from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { Medicine } from '@/app/lib/db';
import { useFirebase } from '@/firebase/provider';
import { i18n, translateCategory } from '@/lib/i18n';

interface InventoryAnalyticsProps {
  medicines: Medicine[];
  lowStockCount: number;
}

export function InventoryAnalytics({ medicines, lowStockCount }: InventoryAnalyticsProps) {
  const { language } = useFirebase();
  const t = i18n[language].inventory.analytics;

  // Data Processing for Category Chart
  const categoryMap = medicines.reduce((acc, m) => {
    acc[m.category] = (acc[m.category] || 0) + m.stock_qty;
    return acc;
  }, {} as Record<string, number>);

  const categoryChartData = Object.entries(categoryMap)
    .map(([category, stock]) => ({
      category: translateCategory(category, language),
      stock,
    }))
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 6);

  const categoryChartConfig = {
    stock: {
      label: t.unitsInStock,
      color: "hsl(var(--primary))",
    },
  } satisfies ChartConfig;

  // Data Processing for Status Chart
  const healthyCount = medicines.filter(m => m.stock_qty >= m.reorder_threshold && m.stock_qty > 0).length;
  const outOfStockCount = medicines.filter(m => m.stock_qty <= 0).length;
  
  const statusChartData = [
    { name: t.healthy, value: healthyCount, fill: "hsl(var(--primary))" },
    { name: t.lowStock, value: lowStockCount, fill: "hsl(var(--destructive))" },
    { name: t.outOfStock, value: outOfStockCount, fill: "#94a3b8" },
  ];

  const statusChartConfig = {
    [t.healthy]: { label: t.healthy, color: "hsl(var(--primary))" },
    [t.lowStock]: { label: t.lowStock, color: "hsl(var(--destructive))" },
    [t.outOfStock]: { label: t.outOfStock, color: "#94a3b8" },
  } satisfies ChartConfig;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" /> {t.categoryTitle}
          </CardTitle>
          <CardDescription>{t.categoryDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={categoryChartConfig} className="h-[300px] w-full">
            <BarChart data={categoryChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis 
                dataKey="category" 
                tickLine={false} 
                axisLine={false} 
                tick={{ fontSize: 10, fill: '#64748b' }}
              />
              <YAxis hide />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="stock" fill="var(--color-stock)" radius={[4, 4, 0, 0]}>
                <LabelList dataKey="stock" position="top" style={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
              </Bar>
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <PieChartIcon className="h-5 w-5 text-primary" /> {t.healthTitle}
          </CardTitle>
          <CardDescription>{t.healthDesc}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center">
          <ChartContainer config={statusChartConfig} className="h-[300px] w-full">
            <RePieChart>
              <ChartTooltip content={<ChartTooltipContent />} />
              <Pie
                data={statusChartData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
              >
                {statusChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <ChartLegend content={<ChartLegendContent />} className="mt-8" />
            </RePieChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
