'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tablets, AlertCircle, Layers, Package, TrendingUp, Clock, Target } from 'lucide-react';
import { InventoryAnalytics } from '@/components/InventoryAnalytics';
import { Medicine, Order, RefillAlert } from '@/app/lib/db';
import { useFirebase } from '@/firebase/provider';
import { i18n, getLocale, translateCategory, translateUnit } from '@/lib/i18n';

interface InventoryRegistryProps {
  data: {
    medicines: Medicine[];
    lowStock: Medicine[];
    refillAlerts: RefillAlert[];
    orders: Order[];
  };
}

export function InventoryRegistry({ data }: InventoryRegistryProps) {
  const { language } = useFirebase();
  const t = i18n[language].inventory;
  const locale = getLocale(language);

  const totalProducts = data.medicines.length;
  const totalUnits = data.medicines.reduce((acc, m) => acc + m.stock_qty, 0);
  const lowStockCount = data.lowStock.length;

  // ROI Calculation Logic
  const totalOrders = data.orders.length;
  const activeAlerts = data.refillAlerts.length;
  const minutesSavedPerOrder = 12;
  const pharmacistHourRate = 65;
  const leadValue = 25;

  const totalTimeSavedHours = Math.round((totalOrders * minutesSavedPerOrder) / 60);
  const automationSavings = totalTimeSavedHours * pharmacistHourRate;
  const leadGenerationValue = activeAlerts * leadValue;
  const projectedROI = automationSavings + leadGenerationValue;

  return (
    <div className="p-4 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1E293B]">{t.pageTitle}</h1>
          <p className="text-muted-foreground mt-1">{t.pageSubtitle}</p>
        </div>
        <div className="flex items-center gap-2 bg-white border rounded-lg px-4 py-2 text-xs font-bold text-slate-500 shadow-sm">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          {t.warehouseLinked}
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
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.totalProducts}</p>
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
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.availableUnits}</p>
                <p className="text-2xl font-black text-[#1E293B]">{totalUnits.toLocaleString(locale)}</p>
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
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.lowStockAlerts}</p>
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
                <p className="text-[10px] font-bold text-indigo-100 uppercase tracking-widest">{t.projectedRoi}</p>
                <p className="text-2xl font-black text-white">${projectedROI.toLocaleString(locale)}</p>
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
              <TrendingUp className="h-5 w-5" /> {t.operationalIntelligence}
            </CardTitle>
            <CardDescription>{t.operationalSub}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Clock className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">{t.automationGain}</p>
                  <p className="text-lg font-black text-slate-900">{totalTimeSavedHours} {t.hoursSaved}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                  <Target className="h-4 w-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">{t.leadGeneration}</p>
                  <p className="text-lg font-black text-slate-900">{activeAlerts} {t.alertsTriggered}</p>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-dashed">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t.estimatedTotalRoi}</p>
                  <p className="text-3xl font-black text-primary">${projectedROI.toLocaleString(locale)}</p>
                </div>
                <Badge className="bg-primary/10 text-primary border-none font-bold py-1 px-3">
                  {t.efficiencyBadge}
                </Badge>
              </div>
              <p className="text-[10px] text-slate-400 mt-4 leading-relaxed">
                {t.roiFootnotePrefix} ${pharmacistHourRate}{t.roiFootnoteMiddle} ${leadValue} {t.roiFootnoteSuffix}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-lg">
        <CardHeader className="bg-slate-50/50 pb-4">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" /> {t.masterListTitle}
          </CardTitle>
          <CardDescription>{t.masterListSub}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider pl-8">{t.columns.id}</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">{t.columns.medicineName}</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">{t.columns.category}</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">{t.columns.stockQty}</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">{t.columns.unit}</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider">{t.columns.prescription}</TableHead>
                <TableHead className="font-bold text-[10px] uppercase tracking-wider pr-8 text-right">{t.columns.status}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.medicines.map((m) => (
                <TableRow key={m.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="font-mono text-[10px] text-slate-400 pl-8">{m.id}</TableCell>
                  <TableCell className="font-bold text-[#1E293B]">
                    {m.name} <span className="text-xs font-medium text-slate-400 ml-1">({m.dosage})</span>
                  </TableCell>
                  <TableCell className="text-xs font-medium text-slate-600">{translateCategory(m.category, language)}</TableCell>
                  <TableCell className={m.stock_qty < m.reorder_threshold ? "text-destructive font-black" : "font-bold"}>
                    {m.stock_qty}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">{translateUnit(m.unit, language)}</TableCell>
                  <TableCell>
                    {m.prescription_required ? (
                      <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 border-none text-[10px] font-bold">{t.rxRequired}</Badge>
                    ) : (
                      <Badge variant="outline" className="text-slate-400 text-[10px] font-bold">{t.otc}</Badge>
                    )}
                  </TableCell>
                  <TableCell className="pr-8 text-right">
                    {m.stock_qty <= 0 ? (
                      <Badge variant="destructive" className="font-bold text-[10px]">{t.outOfStock}</Badge>
                    ) : m.stock_qty < m.reorder_threshold ? (
                      <Badge className="bg-orange-500 text-white border-none font-bold text-[10px]">{t.lowStock}</Badge>
                    ) : (
                      <Badge className="bg-green-600 text-white border-none font-bold text-[10px]">{t.inStock}</Badge>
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
