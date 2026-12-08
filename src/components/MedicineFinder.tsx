'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Search,
  X,
  ShoppingCart,
  Plus,
  Minus,
  ClipboardList,
  User,
  Package,
  Trash2,
  Loader2,
  Pill,
  SlidersHorizontal,
  LayoutGrid,
  ShieldPlus,
  Sparkles,
  Wind,
  Activity,
  Droplets,
  HeartPulse,
  Heart,
  Leaf,
  Eye,
  Stethoscope,
  RefreshCw,
  Wallet,
  History,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useFirebase } from '@/firebase/provider';
import {
  getInventory,
  getPatientInfo,
  getUserHistory,
  getRefillAlerts,
  createManualOrderAction,
} from '@/app/actions/pharmacy';
import { Medicine, Order, RefillAlert } from '@/app/lib/db';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  i18n,
  getLocale,
  translateCategory,
  translateOrderStatus,
  translatePrescriptionFilter,
  translateSortOption,
  translateStockFilter,
  translateUnit,
} from '@/lib/i18n';

const CATEGORIES = [
  'All',
  'Pain Relief',
  'Antibiotics',
  'Vitamins',
  'Respiratory',
  'Digestive',
  'Skin Care',
  'Diabetes',
  'Cardiac',
  'Supplements',
  'Eye Care',
  'Urology',
] as const;

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  All: LayoutGrid,
  'Pain Relief': Pill,
  Antibiotics: ShieldPlus,
  Vitamins: Sparkles,
  Respiratory: Wind,
  Digestive: Activity,
  'Skin Care': Droplets,
  Diabetes: HeartPulse,
  Cardiac: Heart,
  Supplements: Leaf,
  'Eye Care': Eye,
  Urology: Stethoscope,
};

const DEFAULT_MED_IMAGE =
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400&h=300';

// Static UI-only display figure (no payment gateway or wallet backend exists)
const DISPLAY_WALLET_BALANCE = '₹1,250';

function MedicineImage({ src, alt }: { src?: string; alt: string; medicineId: string }) {
  const [imgSrc, setImgSrc] = useState(src || DEFAULT_MED_IMAGE);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImgSrc(src || DEFAULT_MED_IMAGE);
    setHasError(false);
  }, [src]);

  return (
    <div className="w-full h-full relative">
      <Image
        src={imgSrc}
        alt={alt}
        fill
        className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
        data-ai-hint="medicine product"
        onError={() => {
          if (!hasError) {
            setImgSrc(DEFAULT_MED_IMAGE);
            setHasError(true);
          }
        }}
      />
    </div>
  );
}

export function MedicineFinder() {
  const { user, name: userName, language } = useFirebase();
  const { toast } = useToast();
  const t = i18n[language].medicineFinder;
  const locale = getLocale(language);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const filterPanelRef = useRef<HTMLDivElement>(null);

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [patientInfo, setPatientInfo] = useState<any>(null);
  const [patientHistory, setPatientHistory] = useState<Order[]>([]);
  const [refillAlerts, setRefillAlerts] = useState<RefillAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [prescriptionFilter, setPrescriptionFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');

  const [cart, setCart] = useState<{ medicine: Medicine; qty: number }[]>([]);
  const [selectedMed, setSelectedMed] = useState<Medicine | null>(null);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const effectiveId = user?.uid || 'patient123';
      try {
        const [meds, info, history, alerts] = await Promise.all([
          getInventory(),
          getPatientInfo(effectiveId),
          getUserHistory(effectiveId),
          getRefillAlerts(effectiveId),
        ]);
        setMedicines(meds);
        setPatientInfo(info);
        setPatientHistory(history.slice(0, 5));
        setRefillAlerts(alerts);
      } catch (err) {
        console.error('Fetch Error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredMedicines = useMemo(() => {
    return medicines
      .filter((m) => {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          m.name.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q);
        const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
        const matchesPrescription =
          prescriptionFilter === 'All' ||
          (prescriptionFilter === 'Required'
            ? m.prescription_required
            : !m.prescription_required);
        const matchesStock =
          stockFilter === 'All' ||
          (stockFilter === 'In Stock' && m.stock_qty > 0) ||
          (stockFilter === 'Low Stock' &&
            m.stock_qty > 0 &&
            m.stock_qty < m.reorder_threshold) ||
          (stockFilter === 'Out of Stock' && m.stock_qty <= 0);

        return matchesSearch && matchesCategory && matchesPrescription && matchesStock;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
        if (sortBy === 'price-low') return a.unit_price - b.unit_price;
        if (sortBy === 'price-high') return b.unit_price - a.unit_price;
        return 0;
      });
  }, [medicines, searchQuery, categoryFilter, stockFilter, prescriptionFilter, sortBy]);

  const addToCart = (medicine: Medicine) => {
    if (medicine.stock_qty <= 0) {
      toast({
        variant: 'destructive',
        title: t.toasts.outOfStockTitle,
        description: `${medicine.name} ${t.toasts.unavailableSuffix}`,
      });
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.medicine.id === medicine.id);
      if (existing) {
        return prev.map((item) =>
          item.medicine.id === medicine.id
            ? { ...item, qty: Math.min(item.qty + 1, medicine.stock_qty) }
            : item
        );
      }
      return [...prev, { medicine, qty: 1 }];
    });
    toast({
      title: t.toasts.addedTitle,
      description: `${medicine.name} ${t.toasts.addedSuffix}`,
    });
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.medicine.id === id) {
          const newQty = Math.max(1, Math.min(item.qty + delta, item.medicine.stock_qty));
          return { ...item, qty: newQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.medicine.id !== id));
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.medicine.unit_price * item.qty, 0);
  const totalCartItems = cart.reduce((acc, item) => acc + item.qty, 0);

  const handleCheckout = async (skipPrescriptionGate = false) => {
    const hasPrescriptionReq = cart.some((item) => item.medicine.prescription_required);
    if (hasPrescriptionReq && !skipPrescriptionGate) {
      setIsPrescriptionModalOpen(true);
      return;
    }

    setIsLoading(true);
    const effectiveId = user?.uid || 'patient123';
    try {
      for (const item of cart) {
        await createManualOrderAction(
          effectiveId,
          item.medicine.id,
          item.qty,
          '1 per day'
        );
      }
      setCart([]);
      toast({
        title: t.toasts.orderSuccessTitle,
        description: t.toasts.orderSuccessDesc,
      });

      const [meds, history, alerts] = await Promise.all([
        getInventory(),
        getUserHistory(effectiveId),
        getRefillAlerts(effectiveId),
      ]);
      setMedicines(meds);
      setPatientHistory(history.slice(0, 5));
      setRefillAlerts(alerts);
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: t.toasts.checkoutFailedTitle,
        description: err.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const displayPatientName =
    userName || patientInfo?.name || user?.email?.split('@')[0] || 'Patient';
  const nextRefillDays = useMemo(() => {
    if (refillAlerts.length === 0) return null;
    return Math.min(...refillAlerts.map((a) => Math.max(0, a.days_left)));
  }, [refillAlerts]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pb-16">
      {/* LEFT COLUMN: Patient Context */}
      <Card className="lg:col-span-3 lg:sticky lg:top-20 border border-slate-200/80 shadow-sm bg-white rounded-2xl overflow-hidden">
        <CardHeader className="px-5 py-4 border-b border-slate-100">
          <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <User className="h-4 w-4 text-[#2541E5]" />
            {t.patientContext}
          </CardTitle>
        </CardHeader>

        <CardContent className="p-5 space-y-5">
          {/* Patient Identity Row */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-sm font-extrabold text-[#2541E5] shrink-0">
              {displayPatientName[0]?.toUpperCase() || 'P'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">{displayPatientName}</p>
              <p className="text-xs text-slate-500 truncate">
                {patientInfo?.member_id
                  ? `${t.idLabel}: ${patientInfo.member_id}`
                  : t.patientPortalSub}
              </p>
            </div>
          </div>

          <Separator className="bg-slate-100" />

          {/* Summary Rows */}
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-500 font-medium">
                <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
                {t.activePrescriptions}
              </span>
              <span className="font-bold text-slate-900">{patientHistory.length}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-500 font-medium">
                <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                {t.nextRefill}
              </span>
              <span className="font-bold text-slate-900">
                {nextRefillDays !== null
                  ? `${nextRefillDays} ${t.daysUnit}`
                  : t.optimalStatus}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-500 font-medium">
                <Wallet className="h-3.5 w-3.5 text-slate-400" />
                {t.walletBalance}
              </span>
              <span className="font-bold text-slate-900">{DISPLAY_WALLET_BALANCE}</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-[11px] font-bold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
              onClick={() => searchInputRef.current?.focus()}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="truncate">{t.heroTitle}</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[11px] font-bold rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 gap-1.5"
              asChild
            >
              <Link href="/orders">
                <History className="h-3.5 w-3.5" />
                <span className="truncate">{t.viewAllOrders}</span>
              </Link>
            </Button>
          </div>

          {/* Clinical History & Recent Orders (when present) */}
          {patientInfo?.history && patientInfo.history.length > 0 && (
            <>
              <Separator className="bg-slate-100" />
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {t.medicalHistory}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {patientInfo.history.map((h: string, i: number) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="bg-slate-100 text-slate-600 border-none font-medium text-[10px]"
                    >
                      {h}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          {patientHistory.length > 0 && (
            <>
              <Separator className="bg-slate-100" />
              <div className="space-y-2.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {t.recentOrders}
                </p>
                <div className="space-y-2">
                  {patientHistory.slice(0, 3).map((order) => {
                    const med = medicines.find((m) => m.id === order.medicine_id);
                    return (
                      <div
                        key={order.id}
                        className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <div className="relative h-8 w-8 bg-white rounded-lg border overflow-hidden shrink-0">
                          <MedicineImage
                            src={med?.imageUrl}
                            alt={med?.name || t.medicationFallback}
                            medicineId={order.medicine_id}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-slate-700 truncate">
                            {med?.name || t.medicationFallback}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {translateOrderStatus(order.status, language)} •{' '}
                            {new Date(order.date).toLocaleDateString(locale)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* CENTER COLUMN: Hero Search, Filters & 3-Column Medicine Grid */}
      <div className="lg:col-span-6 space-y-5">
        {/* Indigo-Blue Gradient Hero Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2541E5] via-[#3450F0] to-[#3B33C8] p-6 sm:p-7 text-white shadow-lg shadow-indigo-500/15">
          {/* Subtle decorative circular glow */}
          <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute right-8 bottom-0 h-28 w-28 rounded-full border-4 border-white/10" />

          <div className="relative z-10 space-y-1.5">
            <h2 className="text-2xl sm:text-[26px] font-extrabold tracking-tight">
              {t.heroTitle}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/90 font-medium">
              {t.heroSubtitle}
            </p>
          </div>

          <div className="relative z-10 mt-5 flex items-center gap-2 rounded-xl bg-white/15 p-1.5 border border-white/25 backdrop-blur-sm">
            <div className="relative flex-1 flex items-center">
              <Search className="absolute left-3 h-4 w-4 text-white/75 pointer-events-none" />
              <Input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-8 h-9 bg-transparent border-none text-white placeholder:text-white/75 focus-visible:ring-0 text-xs sm:text-sm shadow-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 text-white/75 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setShowFilters((prev) => !prev)}
              className="h-9 px-3.5 rounded-lg bg-white/20 hover:bg-white/30 text-white border border-white/25 text-xs font-bold gap-1.5 shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t.filtersBtn}
            </Button>
          </div>
        </div>

        {/* Category Pills + Sub-Filters */}
        {showFilters && (
          <div ref={filterPanelRef} className="space-y-4">
            {/* Category Pills */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat] || Pill;
                const isActive = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border',
                      isActive
                        ? 'bg-[#2541E5] text-white border-[#2541E5] shadow-sm shadow-indigo-500/20'
                        : 'bg-white text-slate-600 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{translateCategory(cat, language)}</span>
                  </button>
                );
              })}
            </div>

            {/* Stock Status, Prescription Status & Sort Row */}
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                {/* Stock Status */}
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-slate-500">
                    {t.stockStatusLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['In Stock', 'Low Stock', 'Out of Stock'] as const).map((status) => {
                      const isActive = stockFilter === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            setStockFilter((prev) => (prev === status ? 'All' : status))
                          }
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors',
                            isActive
                              ? 'bg-indigo-50 text-[#2541E5] border-[#2541E5]'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          )}
                        >
                          {translateStockFilter(status, language)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Prescription Status */}
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-slate-500">
                    {t.prescriptionLabel}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['All', 'Required', 'Non-Prescription'] as const).map((rx) => {
                      const isActive = prescriptionFilter === rx;
                      const label =
                        rx === 'Non-Prescription'
                          ? t.otc
                          : rx === 'Required'
                            ? t.rxRequired
                            : translatePrescriptionFilter(rx, language);
                      return (
                        <button
                          key={rx}
                          type="button"
                          onClick={() => setPrescriptionFilter(rx)}
                          className={cn(
                            'px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors',
                            isActive
                              ? 'bg-indigo-50 text-[#2541E5] border-[#2541E5]'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                          )}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Sort By */}
              <div className="space-y-1 shrink-0">
                <p className="text-[11px] font-semibold text-slate-500">{t.sortByLabel}</p>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[165px] h-8 text-xs font-semibold rounded-xl bg-white border-slate-200">
                    <SelectValue placeholder={t.sortPlaceholder} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name-asc">
                      {translateSortOption('name-asc', language)}
                    </SelectItem>
                    <SelectItem value="name-desc">
                      {translateSortOption('name-desc', language)}
                    </SelectItem>
                    <SelectItem value="price-low">
                      {translateSortOption('price-low', language)}
                    </SelectItem>
                    <SelectItem value="price-high">
                      {translateSortOption('price-high', language)}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Result Count */}
        <p className="text-xs font-semibold text-slate-500">
          {t.showingPrefix} {filteredMedicines.length} {t.medicinesCountSuffix}
        </p>

        {/* Medicine Grid (3 Columns on xl desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {isLoading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
              <Loader2 className="h-9 w-9 animate-spin text-[#2541E5] mb-3" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t.syncingInventory}
              </p>
            </div>
          ) : filteredMedicines.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-slate-200">
              <Package className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-700">{t.noMedicinesTitle}</h3>
              <p className="text-xs text-slate-400 mt-1">{t.noMedicinesSub}</p>
            </div>
          ) : (
            filteredMedicines.map((med) => {
              const isOut = med.stock_qty <= 0;
              const isLow = !isOut && med.stock_qty < med.reorder_threshold;

              return (
                <Card
                  key={med.id}
                  className="group overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 bg-white rounded-2xl flex flex-col"
                >
                  {/* Image Header */}
                  <div className="relative aspect-[16/10] bg-slate-50/90 border-b border-slate-100 overflow-hidden">
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <Badge
                        className={cn(
                          'border-none font-bold text-[10px] px-2 py-0.5 rounded-full shadow-xs',
                          isOut
                            ? 'bg-red-500 text-white'
                            : isLow
                              ? 'bg-orange-500 text-white'
                              : 'bg-emerald-500 text-white'
                        )}
                      >
                        {isOut
                          ? t.outOfStock
                          : isLow
                            ? `${t.lowStockPrefix}: ${med.stock_qty}`
                            : `${t.inStockPrefix}: ${med.stock_qty}`}
                      </Badge>
                    </div>

                    <div className="absolute top-2.5 right-2.5 z-10">
                      <Badge
                        variant="outline"
                        className={cn(
                          'font-bold text-[10px] px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs',
                          med.prescription_required
                            ? 'text-amber-700 border-amber-300'
                            : 'text-emerald-700 border-emerald-200'
                        )}
                      >
                        {med.prescription_required ? t.rxRequired : t.otc}
                      </Badge>
                    </div>

                    <MedicineImage src={med.imageUrl} alt={med.name} medicineId={med.id} />
                  </div>

                  {/* Body */}
                  <CardContent className="p-4 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 leading-snug line-clamp-1">
                        {med.name}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                        {translateCategory(med.category, language)}
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between gap-2 pt-1">
                      <span className="text-base font-extrabold text-slate-900">
                        ₹{med.unit_price.toFixed(2)}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 truncate">
                        {med.dosage} • {translateUnit(med.unit, language)}
                      </span>
                    </div>
                  </CardContent>

                  {/* Actions */}
                  <CardFooter className="p-4 pt-0 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-xs font-bold rounded-xl h-8 border-slate-200 text-slate-700 hover:bg-slate-50"
                      onClick={() => setSelectedMed(med)}
                    >
                      {t.detailsBtn}
                    </Button>
                    <Button
                      size="sm"
                      disabled={isOut}
                      className="flex-1 text-xs font-bold rounded-xl h-8 bg-[#3B49DF] hover:bg-[#2F3CC8] text-white gap-1.5"
                      onClick={() => addToCart(med)}
                    >
                      <ShoppingCart className="h-3 w-3" />
                      {t.addToCartBtn}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Your Order Cart */}
      <Card className="lg:col-span-3 lg:sticky lg:top-20 border border-slate-200/80 shadow-sm bg-white rounded-2xl flex flex-col max-h-[calc(100vh-110px)] overflow-hidden">
        <CardHeader className="px-5 py-4 border-b border-slate-100">
          <CardTitle className="text-sm font-bold text-slate-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-[#2541E5]" />
              {t.yourOrder}
            </span>
            <Badge
              variant="secondary"
              className="bg-slate-100 text-slate-600 border-none text-[11px] font-bold px-2.5 py-0.5 rounded-full"
            >
              ({totalCartItems} {t.itemsLabel})
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1 px-5 py-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-center space-y-3">
                <div className="bg-slate-50 p-4 rounded-2xl border border-dashed border-slate-200">
                  <ShoppingCart className="h-8 w-8 text-slate-300" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-700">{t.noItemsAdded}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">{t.searchAndAdd}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.medicine.id}
                    className="flex items-center gap-3 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <div className="relative h-12 w-12 bg-slate-50 rounded-xl overflow-hidden border border-slate-200/80 shrink-0">
                      <MedicineImage
                        src={item.medicine.imageUrl}
                        alt={item.medicine.name}
                        medicineId={item.medicine.id}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {item.medicine.name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.qty} × ₹{item.medicine.unit_price.toFixed(2)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.medicine.id, -1)}
                        aria-label="Decrease quantity"
                        className="h-6 w-6 flex items-center justify-center border border-slate-200 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      >
                        <Minus className="h-2.5 w-2.5" />
                      </button>
                      <span className="text-xs font-bold w-5 text-center text-slate-800">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.medicine.id, 1)}
                        aria-label="Increase quantity"
                        className="h-6 w-6 flex items-center justify-center border border-slate-200 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      >
                        <Plus className="h-2.5 w-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.medicine.id)}
                        aria-label="Remove item"
                        className="ml-1 text-slate-300 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="p-5 bg-slate-50/70 border-t border-slate-100 space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-500 font-medium">
                <span>{t.subtotal}</span>
                <span className="font-bold text-slate-800">₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 font-medium">
                <span>{t.gst}</span>
                <span className="font-bold text-slate-800">
                  ₹{(cartTotal * 0.18).toFixed(2)}
                </span>
              </div>
              <Separator className="bg-slate-200/80" />
              <div className="flex justify-between items-baseline pt-0.5">
                <span className="text-sm font-bold text-slate-900">{t.totalAmount}</span>
                <span className="text-lg font-extrabold text-[#2541E5]">
                  ₹{(cartTotal * 1.18).toFixed(2)}
                </span>
              </div>
            </div>

            <Button
              className="w-full h-10 bg-[#3B49DF] hover:bg-[#2F3CC8] text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-500/20 gap-2"
              disabled={cart.length === 0 || isLoading}
              onClick={() => void handleCheckout(false)}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ExternalLink className="h-3.5 w-3.5" />
              )}
              {t.completeOrder}
            </Button>

            <div className="flex items-start gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-[11px] text-slate-500 leading-snug">
              <AlertTriangle className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>{t.rxVerificationNotice}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Medicine Details Dialog */}
      <Dialog open={!!selectedMed} onOpenChange={(open) => !open && setSelectedMed(null)}>
        <DialogContent className="sm:max-w-2xl rounded-3xl overflow-hidden p-0 border-none shadow-2xl">
          {selectedMed && (
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-square bg-slate-50 p-10">
                <MedicineImage
                  src={selectedMed.imageUrl}
                  alt={selectedMed.name}
                  medicineId={selectedMed.id}
                />
                <Badge className="absolute top-6 left-6 bg-[#2541E5] text-white border-none font-bold uppercase text-[9px]">
                  {translateCategory(selectedMed.category, language)}
                </Badge>
              </div>
              <div className="p-8 space-y-6">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black text-slate-800">
                    {selectedMed.name}
                  </DialogTitle>
                  <DialogDescription className="font-bold text-[#2541E5]">
                    {selectedMed.dosage} • {translateUnit(selectedMed.unit, language)}
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {selectedMed.description}
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-2xl border">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        {t.unitPrice}
                      </p>
                      <p className="text-lg font-black text-slate-900">
                        ₹{selectedMed.unit_price.toFixed(2)}
                      </p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                        {t.stockLabel}
                      </p>
                      <p className="text-lg font-black text-slate-900">
                        {selectedMed.stock_qty} {t.unitsLabel}
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant="outline"
                    className={cn(
                      'w-full justify-center py-2 font-black text-[10px] uppercase tracking-widest border-2',
                      selectedMed.prescription_required
                        ? 'text-red-600 border-red-100 bg-red-50'
                        : 'text-emerald-600 border-emerald-100 bg-emerald-50'
                    )}
                  >
                    {selectedMed.prescription_required
                      ? t.clinicalVerificationReq
                      : t.otcApproved}
                  </Badge>
                </div>

                <DialogFooter className="sm:justify-start gap-2 pt-4">
                  <Button
                    className="flex-1 bg-[#3B49DF] hover:bg-[#2F3CC8] text-white font-black rounded-2xl h-11 shadow-lg shadow-indigo-500/20"
                    disabled={selectedMed.stock_qty <= 0}
                    onClick={() => {
                      addToCart(selectedMed);
                      setSelectedMed(null);
                    }}
                  >
                    {t.addToCartBtn}
                  </Button>
                </DialogFooter>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Prescription Verification Dialog */}
      <Dialog open={isPrescriptionModalOpen} onOpenChange={setIsPrescriptionModalOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader className="text-center space-y-3">
            <div className="mx-auto bg-red-50 p-3 rounded-2xl w-fit">
              <ShieldCheck className="h-8 w-8 text-red-600" />
            </div>
            <DialogTitle className="text-2xl font-black text-slate-800">
              {t.verificationRequiredTitle}
            </DialogTitle>
            <DialogDescription className="font-medium text-slate-500">
              {t.verificationRequiredDesc}
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
            <Pill className="h-10 w-10 text-slate-300" />
            <div className="text-center">
              <p className="text-sm font-bold text-slate-700">{t.uploadPrescription}</p>
              <p className="text-[10px] text-slate-400 uppercase font-bold mt-1">
                {t.supportedFormats}
              </p>
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              className="flex-1 rounded-2xl font-bold h-11"
              onClick={() => setIsPrescriptionModalOpen(false)}
            >
              {t.cancel}
            </Button>
            <Button
              className="flex-1 bg-[#3B49DF] hover:bg-[#2F3CC8] rounded-2xl font-black h-11"
              onClick={() => {
                setIsPrescriptionModalOpen(false);
                toast({
                  title: t.toasts.rxVerifiedTitle,
                  description: t.toasts.rxVerifiedDesc,
                });
                void handleCheckout(true);
              }}
            >
              {t.establishAuth}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
