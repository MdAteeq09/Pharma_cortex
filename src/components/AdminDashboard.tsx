
'use client';

import { useState, useEffect } from 'react';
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
import { 
  Activity,
  ClipboardList, 
  ArrowDownToLine,
  CheckCircle2,
  RefreshCcw
} from 'lucide-react';
import { Medicine, Order, RefillAlert } from '@/app/lib/db';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase/provider';
import { i18n, getLocale, translateOrderStatus, translateUnit } from '@/lib/i18n';

type DashboardProps = {
  data: {
    medicines: Medicine[];
    lowStock: Medicine[];
    refillAlerts: RefillAlert[];
    orders: Order[];
  };
};

export function AdminDashboard({ data }: DashboardProps) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const { language } = useFirebase();

  const t = i18n[language].adminDashboard;
  const locale = getLocale(language);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(locale);
    } catch (e) {
      return 'N/A';
    }
  };

  const handleRefresh = () => {
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t.pageTitle}</h1>
          <p className="text-muted-foreground">{t.pageSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-card border rounded-lg px-4 py-2 text-sm text-muted-foreground shadow-sm">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            {t.liveSync}
          </div>
          <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-2 font-bold text-xs">
            <RefreshCcw className="h-3.5 w-3.5" /> {t.refresh}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="shadow-lg border-none bg-card/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-[#1E293B]">
              <Activity className="h-5 w-5 text-primary" /> {t.inventoryTitle}
            </CardTitle>
            <CardDescription>{t.inventorySub}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.table.medicine}</TableHead>
                  <TableHead>{t.table.stock}</TableHead>
                  <TableHead>{t.table.status}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.medicines.map((m) => (
                  <TableRow key={m.id} className={m && m.stock_qty < m.reorder_threshold ? "bg-destructive/5" : ""}>
                    <TableCell className="font-medium">
                      {m?.name || t.unknown} <span className="text-[10px] text-muted-foreground ml-1">({m?.dosage || 'N/A'})</span>
                    </TableCell>
                    <TableCell className="font-mono font-bold">{m?.stock_qty || 0} {m?.unit ? translateUnit(m.unit, language) : ''}</TableCell>
                    <TableCell>
                      {!m ? <Badge variant="outline">N/A</Badge> : m.stock_qty <= 0 ? (
                        <Badge variant="destructive">{t.status.out}</Badge>
                      ) : m.stock_qty < m.reorder_threshold ? (
                        <Badge className="bg-orange-500 text-white">{t.status.low}</Badge>
                      ) : (
                        <Badge className="bg-green-600 text-white">{t.status.healthy}</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-none bg-card/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <ArrowDownToLine className="h-5 w-5" /> {t.refillsTitle}
            </CardTitle>
            <CardDescription>{t.refillsSub}</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.table.patient}</TableHead>
                  <TableHead>{t.table.medicine}</TableHead>
                  <TableHead>{t.table.daysLeft}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.refillAlerts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-12 text-muted-foreground italic">
                      {t.noAlerts}
                    </TableCell>
                  </TableRow>
                ) : (
                  data.refillAlerts.map((alert, i) => (
                    <TableRow key={i} className={alert && alert.days_left <= 2 ? "bg-orange-50" : ""}>
                      <TableCell className="font-medium">{alert?.patient_name || t.table.patient}</TableCell>
                      <TableCell>{alert?.medicine_name || t.table.medicine}</TableCell>
                      <TableCell className={alert && alert.days_left <= 2 ? "font-bold text-destructive" : "font-bold text-orange-700"}>
                        {alert?.days_left || 0}{t.daysSuffix}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-lg border-none bg-card/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[#1E293B]">
            <ClipboardList className="h-5 w-5 text-primary" /> {t.ordersTitle}
          </CardTitle>
          <CardDescription>{t.ordersSub}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.table.orderId}</TableHead>
                <TableHead>{t.table.patient}</TableHead>
                <TableHead>{t.table.medicine}</TableHead>
                <TableHead>{t.table.date}</TableHead>
                <TableHead>{t.table.status}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.orders.slice(0, 8).map((order) => {
                const med = data.medicines.find(m => m.id === order.medicine_id);
                return (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs font-bold">{order?.id || 'N/A'}</TableCell>
                    <TableCell className="text-xs font-medium">
                      {order.patient_id === 'patient123' ? 'John Doe' : order.patient_id.slice(0, 8)}
                    </TableCell>
                    <TableCell className="text-xs">{med?.name || t.unknownMed}</TableCell>
                    <TableCell className="text-xs">{formatDate(order.date)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-green-600 text-[10px] font-extrabold uppercase tracking-wider">
                        <CheckCircle2 className="h-3 w-3" /> {order?.status ? translateOrderStatus(order.status, language) : 'N/A'}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
