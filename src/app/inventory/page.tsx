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
import { Tablets, AlertCircle, Layers, Package, TrendingUp, Clock, Target } from 'lucide-react';
import { InventoryAnalytics } from '@/components/InventoryAnalytics';

export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  const data = await getDashboardData();

  const totalProducts = data.medicines.length;
  const totalUnits = data.medicines.reduce((acc, m) => acc + m.stock_qty, 0);
  const lowStockCount = data.lowStock.length;

  // ROI Calculation Logic
  const totalOrders = data.orders.length;
  const activeAlerts = data.refillAlerts.length;
  const minutesSavedPerOrder = 12; // AI automation vs manual processing time
  const pharmacistHourRate = 65; // Average hourly rate for clinical verification
  const leadValue = 25; // Estimated value per proactively captured refill

  const totalTimeSavedHours = Math.round((totalOrders * minutesSavedPerOrder) / 60);
  const automationSavings = totalTimeSavedHours * pharmacistHourRate;
  const leadGenerationValue = activeAlerts * leadValue;
  const projectedROI = automationSavings + leadGenerationValue;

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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

        <Card className="border-none shadow-sm bg-gradient-to-br from-indigo-600 to-violet-700 text-white overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-xl">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-indigo-100 uppercase tracking-widest">Projected ROI</p>
                <p className="text-2xl font-black text-white">${projectedROI.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <InventoryAnalytics medicines={data.medicines} lowStockCount={lowStockCount} />
        </div>
        <Card className="border-none shadow-lg bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-bold flex items-center gap-2 text-indigo-700">
              <TrendingUp className="h-5 w-5" /> Operational Intelligence
            </CardTitle>
            <CardDescription>Estimated value generated by Agentic AI automation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Clock className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Automation Gain</p>
                  <p className="text-lg font-black text-slate-900">{totalTimeSavedHours} Hours Saved</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <Target className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Lead Generation</p>
                  <p className="text-lg font-black text-slate-900">{activeAlerts} Alerts Triggered</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-dashed">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estimated Total ROI</p>
                  <p className="text-3xl font-black text-primary">${projectedROI.toLocaleString()}</p>
                </div>
                <Badge className="bg-primary/10 text-primary border-none font-bold py-1 px-3">
                  +15.2% Efficiency
                </Badge>
              </div>
              <p className="text-[10px] text-slate-400 mt-4 leading-relaxed">
                *ROI is calculated based on ${pharmacistHourRate}/hr clinical verification cost and ${leadValue} projected revenue per predictive refill alert capture.
              </p>
            </div>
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
