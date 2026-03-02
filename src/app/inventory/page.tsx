
import { getDashboardData } from '@/app/actions/pharmacy';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tablets, AlertCircle, Layers, Package, BarChart3, PieChart } from 'lucide-react';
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

export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  const data = await getDashboardData();

  const totalProducts = data.medicines.length;
  const totalUnits = data.medicines.reduce((acc, m) => acc + m.stock_qty, 0);
  const lowStockCount = data.lowStock.length;

  // Data Processing for Category Chart
  const categoryMap = data.medicines.reduce((acc, m) => {
    acc[m.category] = (acc[m.category] || 0) + m.stock_qty;
    return acc;
  }, {} as Record<string, number>);

  const categoryChartData = Object.entries(categoryMap)
    .map(([category, stock]) => ({ category, stock }))
    .sort((a, b) => b.stock - a.stock)
    .slice(0, 6);

  const categoryChartConfig = {
    stock: {
      label: "Units in Stock",
      color: "hsl(var(--primary))",
    },
  } satisfies ChartConfig;

  // Data Processing for Status Chart
  const healthyCount = data.medicines.filter(m => m.stock_qty >= m.reorder_threshold && m.stock_qty > 0).length;
  const outOfStockCount = data.medicines.filter(m => m.stock_qty <= 0).length;
  
  const statusChartData = [
    { name: "Healthy", value: healthyCount, fill: "hsl(var(--primary))" },
    { name: "Low Stock", value: lowStockCount, fill: "hsl(var(--destructive))" },
    { name: "Out of Stock", value: "#94a3b8", fill: "#94a3b8" },
  ];

  const statusChartConfig = {
    Healthy: { label: "Healthy", color: "hsl(var(--primary))" },
    LowStock: { label: "Low Stock", color: "hsl(var(--destructive))" },
    OutOfStock: { label: "Out of Stock", color: "#94a3b8" },
  } satisfies ChartConfig;

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1E293B]">Admin Inventory Registry</h1>
          <p className="text-muted-foreground mt-1">Complete management of medication stock and requirements.</p>
        </div>
        <div className="flex items-center gap-2 bg-white border rounded-lg px-4 py-2 text-xs font-bold text-slate-500 shadow-sm">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          WAREHOUSE LINKED
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 p-3 rounded-xl">
                <Tablets className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Products</p>
                <p className="text-2xl font-black text-[#1E293B]">{totalProducts}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-50 p-3 rounded-xl">
                <Layers className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Available Units</p>
                <p className="text-2xl font-black text-[#1E293B]">{totalUnits.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`border-none shadow-sm overflow-hidden ${lowStockCount > 0 ? 'bg-orange-50 border-l-4 border-l-orange-500' : 'bg-white'}`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`${lowStockCount > 0 ? 'bg-orange-100' : 'bg-slate-100'} p-3 rounded-xl`}>
                <AlertCircle className={`h-6 w-6 ${lowStockCount > 0 ? 'text-orange-600' : 'text-slate-400'}`} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Low Stock Alerts</p>
                <p className={`text-2xl font-black ${lowStockCount > 0 ? 'text-orange-700' : 'text-[#1E293B]'}`}>{lowStockCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" /> Category Distribution
            </CardTitle>
            <CardDescription>Stock units available by top therapeutic categories.</CardDescription>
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
              <PieChart className="h-5 w-5 text-primary" /> Stock Health Overview
            </CardTitle>
            <CardDescription>Distribution of product availability status.</CardDescription>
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

      <Card className="border-none shadow-lg">
        <CardHeader className="bg-slate-50/50 pb-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" /> Master Inventory List
          </CardTitle>
          <CardDescription>Real-time view of all pharmaceutical stock and legal requirements.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider pl-8">ID</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">Medicine Name</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">Category</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">Stock Qty</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">Unit</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">Prescription</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider pr-8 text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.medicines.map((m) => (
                <TableRow key={m.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="font-mono text-[10px] text-slate-400 pl-8">{m.id}</TableCell>
                  <TableCell className="font-bold text-[#1E293B]">
                    {m.name} <span className="text-xs font-medium text-slate-400 ml-1">({m.dosage})</span>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-slate-600">{m.category}</TableCell>
                  <TableCell className={m.stock_qty < m.reorder_threshold ? "text-destructive font-black" : "font-bold"}>
                    {m.stock_qty}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">{m.unit}</TableCell>
                  <TableCell>
                    {m.prescription_required ? (
                      <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 border-none text-[10px] font-bold">Required</Badge>
                    ) : (
                      <Badge variant="outline" className="text-slate-400 text-[10px] font-bold">OTC</Badge>
                    )}
                  </TableCell>
                  <TableCell className="pr-8 text-right">
                    {m.stock_qty <= 0 ? (
                      <Badge variant="destructive" className="font-bold text-[10px]">Out of Stock</Badge>
                    ) : m.stock_qty < m.reorder_threshold ? (
                      <Badge className="bg-orange-500 text-white border-none font-bold text-[10px]">Low Stock</Badge>
                    ) : (
                      <Badge className="bg-green-600 text-white border-none font-bold text-[10px]">In Stock</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
