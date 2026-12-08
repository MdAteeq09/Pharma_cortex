'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Package, Bell, History, Tablets, LogOut, ShieldAlert, Languages } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useFirebase, useLogout } from '@/firebase/provider';
import { i18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Navbar() {
  const pathname = usePathname();
  const { user, role, name, language, setLanguage } = useFirebase();
  const logout = useLogout();

  const t = i18n[language].navbar;

  const handleLanguageToggle = () => {
    setLanguage(language === 'EN' ? 'MR' : 'EN');
  };

  const isAuthPage = pathname === '/login' || pathname === '/signup';
  if (isAuthPage) {
    return (
      <header className="border-b px-4 sm:px-8 py-4 flex items-center justify-between bg-white">
        <div className="w-20 hidden sm:block" />
        <div className="flex items-center gap-3">
          <div className="bg-[#4D67F6] p-2 rounded-lg text-white shadow-lg">
            <Tablets className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#1E293B]">{t.brand}</h1>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLanguageToggle}
          title={t.switchTitle}
          className="flex items-center gap-1.5 text-slate-600 font-bold border rounded-lg px-3 hover:bg-slate-50"
        >
          <Languages className="h-4 w-4" />
          <span className="text-xs">{t.langToggle}</span>
        </Button>
      </header>
    );
  }

  const links = [
    { href: '/chat', label: t.nav.chat, icon: Search, roles: ['user', 'admin'] },
    { href: '/orders', label: t.nav.orders, icon: History, roles: ['user', 'admin'] },
    { href: '/refills', label: t.nav.refills, icon: Bell, roles: ['user', 'admin'] },
    { href: '/inventory', label: t.nav.inventory, icon: Package, roles: ['admin'] },
  ];

  return (
    <header className="w-full bg-white/95 backdrop-blur border-b border-slate-200/80 sticky top-0 z-50">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href={role === 'admin' ? '/admin' : '/chat'} className="flex items-center gap-3 shrink-0">
          <div className="bg-gradient-to-br from-[#3B49DF] to-[#2541E5] p-2 rounded-xl text-white shadow-sm">
            <Tablets className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">{t.brand}</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
              {role === 'admin' ? t.adminSubtitle : t.patientSubtitle}
            </p>
          </div>
        </Link>

        {/* Center Navigation (Desktop) */}
        <nav className="hidden md:flex items-center gap-1.5">
          {links.filter(link => link.roles.includes(role || 'user')).map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap",
                pathname === href
                  ? "bg-slate-100/90 text-[#2541E5] ring-1 ring-slate-200/80 shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Right Controls: Segmented Language Pill & User Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div
            role="group"
            aria-label={t.switchTitle}
            className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold"
          >
            <button
              type="button"
              onClick={() => setLanguage('MR')}
              className={cn(
                'flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-all',
                language === 'MR'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              )}
            >
              <Languages className="h-3.5 w-3.5" />
              <span>मराठी</span>
            </button>
            <button
              type="button"
              onClick={() => setLanguage('EN')}
              className={cn(
                'px-2.5 py-1.5 rounded-lg transition-all',
                language === 'EN'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              )}
            >
              EN
            </button>
          </div>

          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900 leading-tight">{name || user?.email?.split('@')[0]}</p>
            <div className="flex items-center justify-end gap-1 mt-0.5">
              {role === 'admin' && <ShieldAlert className="h-3 w-3 text-amber-500" />}
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {role === 'admin' ? t.account.admin : t.account.patient}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0 border border-slate-200 bg-slate-50 hover:bg-slate-100">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-indigo-50 text-[#2541E5] text-xs font-extrabold">
                    {(name || user?.email)?.[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>{t.account.security}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs py-3 text-slate-500">
                {t.account.loggedInAs} <span className="font-bold ml-1 text-slate-900 truncate">{user?.email}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive font-bold cursor-pointer">
                <LogOut className="mr-2 h-4 w-4" /> {t.account.logout}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="flex md:hidden items-center gap-1.5 px-4 py-2 border-t border-slate-100 bg-slate-50/70 overflow-x-auto no-scrollbar">
        {links.filter(link => link.roles.includes(role || 'user')).map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap",
              pathname === href
                ? "bg-white text-[#2541E5] shadow-sm ring-1 ring-slate-200"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}