'use client';

import { useState, useEffect, useMemo } from 'react';
import { Search, X, ShoppingCart, Plus, Minus, Info, ClipboardList, User, Package, ShieldCheck, Heart, LayoutGrid, List, PhoneCall, Trash2, ArrowRight, Loader2, Pill } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useFirebase } from '@/firebase/provider';
import {
  i18n,
  getLocale,
  translateCategory,
  translateOrderStatus,
  translatePrescriptionFilter,
  translateSortOption,
  translateStockFilter,
} from '@/lib/i18n';
import { getInventory, getPatientInfo, getUserHistory, createManualOrderAction } from '@/app/actions/pharmacy';
import { Medicine, Order } from '@/app/lib/db';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const CATEGORIES = ['All', 'Pain Relief', 'Antibiotics', 'Vitamins', 'Respiratory', 'Digestive', 'Skin Care', 'Diabetes', 'Cardiac', 'Supplements', 'Eye Care', 'Urology'];

const DEFAULT_MED_IMAGE = 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400&h=300';

function MedicineImage({ src, alt, medicineId }: { src?: string; alt: string; medicineId: string }) {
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
        className="object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500"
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
  
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [patientInfo, setPatientInfo] = useState<any>(null);
  const [patientHistory, setPatientHistory] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [prescriptionFilter, setPrescriptionFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  
  const [cart, setCart] = useState<{ medicine: Medicine; qty: number }[]>([]);
  const [selectedMed, setSelectedMed] = useState<Medicine | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [meds, info, history] = await Promise.all([
          getInventory(),
          getPatientInfo(user?.uid || 'patient123'),
          getUserHistory(user?.uid || 'patient123')
        ]);
        setMedicines(meds);
        setPatientInfo(info);
        setPatientHistory(history.slice(0, 5));
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredMedicines = useMemo(() => {
    return medicines
      .filter(m => {
        const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            m.category.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || m.category === categoryFilter;
        const matchesPrescription = prescriptionFilter === 'All' || 
                                   (prescriptionFilter === 'Required' ? m.prescription_required : !m.prescription_required);
        const matchesStock = stockFilter === 'All' || 
                            (stockFilter === 'In Stock' && m.stock_qty > 0) ||
                            (stockFilter === 'Low Stock' && m.stock_qty > 0 && m.stock_qty < m.reorder_threshold) ||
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
      toast({ variant: 'destructive', title: t.toasts.outOfStockTitle, description: `${medicine.name} ${t.toasts.unavailableSuffix}` });
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.medicine.id === medicine.id);
      if (existing) {
        return prev.map(item => item.medicine.id === medicine.id ? { ...item, qty: Math.min(item.qty + 1, medicine.stock_qty) } : item);
      }
      return [...prev, { medicine, qty: 1 }];
    });
    toast({ title: t.toasts.addedTitle, description: `${medicine.name} ${t.toasts.addedSuffix}` });
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.medicine.id === id) {
        const newQty = Math.max(1, Math.min(item.qty + delta, item.medicine.stock_qty));
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.medicine.id !== id));
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.medicine.unit_price * item.qty, 0);

  const handleCheckout = async () => {
    const hasPrescriptionReq = cart.some(item => item.medicine.prescription_required);
    if (hasPrescriptionReq) {
      setIsPrescriptionModalOpen(true);
      return;
    }
    
    setIsLoading(true);
    try {
      for (const item of cart) {
        await createManualOrderAction(user?.uid || 'patient123', item.medicine.id, item.qty, '1 per day');
      }
      setCart([]);
      setIsCheckoutOpen(false);
      toast({ title: t.toasts.orderSuccessTitle, description: t.toasts.orderSuccessDesc });
      
      const meds = await getInventory();
      setMedicines(meds);
    } catch (err: any) {
      toast({ variant: 'destructive', title: t.toasts.checkoutFailedTitle, description: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full pb-20">
      <Card className="hidden lg:flex lg:col-span-3 border-none shadow-sm bg-white flex-col max-h-[calc(100vh-140px)]">
        <CardHeader className="bg-slate-50/50 border-b">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <User className="h-5 w-5 text-primary" /> {t.patientContext}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6 overflow-y-auto scrollbar-none">
          {patientInfo ? (
            <>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-800">{patientInfo.name}</p>
                <p className="text-xs text-slate-500 font-mono uppercase tracking-tighter">
                  {t.idLabel}: {patientInfo.member_id} • {t.ageLabel}: {patientInfo.age}
                </p>
              </div>
              <Separator />
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <ClipboardList className="h-3 w-3" /> {t.medicalHistory}
                </p>
                <div className="flex flex-wrap gap-2">
                  {patientInfo.history?.map((h: string, i: number) => (
                    <Badge key={i} variant="secondary" className="bg-slate-100 text-slate-600 border-none font-medium text-[10px]">
                      {h}
                    </Badge>
                  ))}
                  {(!patientInfo.history || patientInfo.history.length === 0) && (
                    <p className="text-xs text-slate-400 italic">{t.noHistory}</p>
                  )}
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Package className="h-3 w-3" /> {t.recentOrders}
                </p>
                <div className="space-y-3">
                  {patientHistory.map((order) => {
                    const med = medicines.find(m => m.id === order.medicine_id);
                    return (
                      <div key={order.id} className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <div className="relative h-10 w-10 bg-white rounded-lg border shadow-sm overflow-hidden shrink-0">
                          <MedicineImage 
                            src={med?.imageUrl} 
                            alt={med?.name || t.medicationFallback}
                            medicineId={order.medicine_id}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-700 truncate">{med?.name || t.medicationFallback}</p>
                          <p className="text-[10px] text-slate-400 truncate capitalize">{translateOrderStatus(order.status, language)} • {new Date(order.date).toLocaleDateString(locale)}</p>
                        </div>
                      </div>
                    );
                  })}
                  <Button variant="outline" className="w-full text-xs font-bold h-8" asChild>
                    <a href="/orders">{t.viewAllOrders}</a>
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-slate-300" />
            </div>
          )}
        </CardContent>
      </Card>

      <div className="lg:col-span-6 flex flex-col gap-6">
        <div className="bg-gradient-to-br from-primary to-indigo-700 p-8 rounded-3xl shadow-xl text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
          <div className="relative z-10 flex items-center gap-6">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md">
              <Package className="h-10 w-10 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tight">{t.heroTitle}</h2>
              <p className="text-white/80 font-medium">{t.heroSubtitle}</p>
            </div>
          </div>
          <div className="mt-8 relative z-10 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-12 h-14 bg-white text-slate-900 border-none rounded-2xl shadow-lg focus-visible:ring-white/20 text-lg"
              />
            </div>
            <Button size="icon" variant="secondary" className="h-14 w-14 rounded-2xl shadow-lg" onClick={() => setSearchQuery('')}>
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>

        <div className="space-y-6 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.categoriesLabel}</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <Badge 
                  key={cat} 
                  variant={categoryFilter === cat ? 'default' : 'outline'}
                  className={cn(
                    "cursor-pointer px-4 py-1.5 rounded-full text-xs font-bold transition-all",
                    categoryFilter === cat ? "shadow-md shadow-primary/20" : "hover:bg-slate-50"
                  )}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {translateCategory(cat, language)}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-50">
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.stockStatusLabel}</p>
              <div className="flex flex-wrap gap-2">
                {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map(s => (
                  <Badge 
                    key={s} 
                    variant={stockFilter === s ? 'default' : 'outline'}
                    className="cursor-pointer px-3 py-1 font-bold text-[10px] rounded-lg"
                    onClick={() => setStockFilter(s)}
                  >
                    {translateStockFilter(s, language)}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.prescriptionLabel}</p>
              <div className="flex flex-wrap gap-2">
                {['All', 'Required', 'Non-Prescription'].map(p => (
                  <Badge 
                    key={p} 
                    variant={prescriptionFilter === p ? 'default' : 'outline'}
                    className="cursor-pointer px-3 py-1 font-bold text-[10px] rounded-lg"
                    onClick={() => setPrescriptionFilter(p)}
                  >
                    {translatePrescriptionFilter(p, language)}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-slate-500">
            {t.showingPrefix} <span className="text-primary">{filteredMedicines.length} {t.medicinesCountSuffix}</span>
          </p>
          <div className="flex items-center gap-3">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px] h-9 text-xs font-bold rounded-xl bg-white">
                <SelectValue placeholder={t.sortPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">{translateSortOption('name-asc', language)}</SelectItem>
                <SelectItem value="name-desc">{translateSortOption('name-desc', language)}</SelectItem>
                <SelectItem value="price-low">{translateSortOption('price-low', language)}</SelectItem>
                <SelectItem value="price-high">{translateSortOption('price-high', language)}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed">
              <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
              <p className="font-bold text-slate-400 uppercase tracking-widest">{t.syncingInventory}</p>
            </div>
          ) : filteredMedicines.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed">
              <Package className="h-12 w-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-slate-600">{t.noMedicinesTitle}</h3>
              <p className="text-slate-400 mt-2">{t.noMedicinesSub}</p>
            </div>
          ) : (
            filteredMedicines.map((med) => (
              <Card key={med.id} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 bg-white rounded-3xl flex flex-col">
                <div className="relative aspect-[4/3] bg-slate-50 p-4">
                  <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                    <Badge className={cn(
                      "border-none font-bold text-[10px] px-2.5 py-1",
                      med.stock_qty <= 0 ? "bg-red-500 text-white" : 
                      med.stock_qty < med.reorder_threshold ? "bg-orange-500 text-white" : 
                      "bg-emerald-500 text-white"
                    )}>
                      {med.stock_qty <= 0 ? t.outOfStock : med.stock_qty < med.reorder_threshold ? `${t.lowStockPrefix}: ${med.stock_qty}` : `${t.inStockPrefix}: ${med.stock_qty}`}
                    </Badge>
                  </div>

                  <MedicineImage src={med.imageUrl} alt={med.name} medicineId={med.id} />
                </div>

                <CardContent className="p-6 flex-1 space-y-4">
                  <div className="space-y-1">
                    <h3 className="font-black text-xl text-slate-800 leading-tight truncate">{med.name}</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{translateCategory(med.category, language)}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-slate-900">₹{med.unit_price.toFixed(2)}</span>
                    <Badge variant="outline" className={cn(
                      "font-bold text-[9px] uppercase tracking-wider border-2",
                      med.prescription_required ? "text-red-600 border-red-100 bg-red-50" : "text-emerald-600 border-emerald-100 bg-emerald-50"
                    )}>
                      {med.prescription_required ? t.rxRequired : t.otc}
                    </Badge>
                  </div>
                </CardContent>

                <CardFooter className="p-6 pt-0 gap-2">
                  <Button variant="outline" className="flex-1 text-xs font-bold rounded-xl h-10 border-2" onClick={() => setSelectedMed(med)}>{t.detailsBtn}</Button>
                  <Button className="flex-1 text-xs font-bold rounded-xl h-10 bg-indigo-600 hover:bg-indigo-700 shadow-md" onClick={() => addToCart(med)}>{t.addToCartBtn}</Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>

      <Card className="lg:col-span-3 border-none shadow-sm bg-white flex flex-col max-h-[calc(100vh-140px)]">
        <CardHeader className="bg-slate-50/50 border-b">
          <CardTitle className="text-lg font-bold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" /> {t.yourOrder}
            </div>
            <Badge className="bg-primary text-white border-none h-6 w-6 rounded-full flex items-center justify-center p-0">{cart.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-1 flex flex-col overflow-hidden">
          <ScrollArea className="flex-1 p-6">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                <div className="bg-slate-50 p-6 rounded-3xl border-2 border-dashed border-slate-200">
                  <ShoppingCart className="h-12 w-12 text-slate-200" />
                </div>
                <div>
                  <h4 className="font-black text-slate-800">{t.noItemsAdded}</h4>
                  <p className="text-xs text-slate-400">{t.searchAndAdd}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => (
                  <div key={item.medicine.id} className="group relative flex items-center gap-4 animate-in slide-in-from-right-4">
                    <div className="relative h-16 w-16 bg-slate-50 rounded-2xl overflow-hidden border shrink-0">
                      <MedicineImage src={item.medicine.imageUrl} alt={item.medicine.name} medicineId={item.medicine.id} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-sm font-black text-slate-800 truncate">{item.medicine.name}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-400">₹{item.medicine.unit_price.toFixed(2)} × {item.qty}</span>
                        <span className="text-xs font-black text-primary">₹{(item.medicine.unit_price * item.qty).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button onClick={() => updateCartQty(item.medicine.id, -1)} className="h-5 w-5 flex items-center justify-center bg-slate-100 rounded text-slate-400 hover:text-primary"><Minus className="h-2 w-2" /></button>
                        <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                        <button onClick={() => updateCartQty(item.medicine.id, 1)} className="h-5 w-5 flex items-center justify-center bg-slate-100 rounded text-slate-400 hover:text-primary"><Plus className="h-2 w-2" /></button>
                        <button onClick={() => removeFromCart(item.medicine.id)} className="ml-auto text-slate-300 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="p-6 bg-slate-50 border-t space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-500 font-bold">
                <span>{t.subtotal}</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-bold">
                <span>{t.gst}</span>
                <span>₹{(cartTotal * 0.18).toFixed(2)}</span>
              </div>
              <Separator className="bg-slate-200" />
              <div className="flex justify-between text-lg font-black text-slate-900">
                <span>{t.totalAmount}</span>
                <span>₹{(cartTotal * 1.18).toFixed(2)}</span>
              </div>
            </div>
            <Button 
              className="w-full h-12 bg-primary hover:bg-primary/90 rounded-2xl font-black text-sm shadow-xl shadow-primary/20 gap-2"
              disabled={cart.length === 0 || isLoading}
              onClick={handleCheckout}
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {t.completeOrder} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedMed} onOpenChange={(open) => !open && setSelectedMed(null)}>
        <DialogContent className="sm:max-w-2xl rounded-3xl overflow-hidden p-0 border-none shadow-2xl">
          {selectedMed && (
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-square bg-slate-50 p-10">
                <MedicineImage src={selectedMed.imageUrl} alt={selectedMed.name} medicineId={selectedMed.id} />
                <Badge className="absolute top-6 left-6 bg-primary text-white border-none font-bold uppercase text-[9px]">
                  {translateCategory(selectedMed.category, language)}
                </Badge>
              </div>
              <div className="p-8 space-y-6">
                <DialogHeader>
                  <DialogTitle className="text-3xl font-black text-slate-800">{selectedMed.name}</DialogTitle>
                  <DialogDescription className="font-bold text-primary">{selectedMed.dosage}</DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">{selectedMed.description}</p>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-2xl border">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t.unitPrice}</p>
                      <p className="text-lg font-black text-slate-900">₹{selectedMed.unit_price.toFixed(2)}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl border">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{t.stockLabel}</p>
                      <p className="text-lg font-black text-slate-900">{selectedMed.stock_qty} {t.unitsLabel}</p>
                    </div>
                  </div>

                  <Badge variant="outline" className={cn(
                    "w-full justify-center py-2 font-black text-[10px] uppercase tracking-widest border-2",
                    selectedMed.prescription_required ? "text-red-600 border-red-100 bg-red-50" : "text-emerald-600 border-emerald-100 bg-emerald-50"
                  )}>
                    {selectedMed.prescription_required ? t.clinicalVerificationReq : t.otcApproved}
                  </Badge>
                </div>

                <DialogFooter className="sm:justify-start gap-2 pt-4">
                  <Button className="flex-1 bg-primary text-white font-black rounded-2xl h-12 shadow-lg shadow-primary/20" onClick={() => { addToCart(selectedMed); setSelectedMed(null); }}>{t.addToCartBtn}</Button>
                </DialogFooter>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isPrescriptionModalOpen} onOpenChange={setIsPrescriptionModalOpen}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader className="text-center space-y-3">
            <div className="mx-auto bg-red-50 p-3 rounded-2xl w-fit">
              <ShieldCheck className="h-8 w-8 text-red-600" />
            </div>
            <DialogTitle className="text-2xl font-black text-slate-800">{t.verificationRequiredTitle}</DialogTitle>
            <DialogDescription className="font-medium text-slate-500">
              {t.verificationRequiredDesc}
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-4 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer">
            <Pill className="h-10 w-10 text-slate-300" />
            <div className="text-center">
              <p className="text-sm font-bold text-slate-700">{t.uploadPrescription}</p>
              <p className="text-[10px] text-slate-400 uppercase font-bold mt-1">{t.supportedFormats}</p>
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" className="flex-1 rounded-2xl font-bold h-11" onClick={() => setIsPrescriptionModalOpen(false)}>{t.cancel}</Button>
            <Button className="flex-1 bg-primary rounded-2xl font-black h-11" onClick={() => {
               setIsPrescriptionModalOpen(false);
               toast({ title: t.toasts.rxVerifiedTitle, description: t.toasts.rxVerifiedDesc });
               handleCheckout();
            }}>{t.establishAuth}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}