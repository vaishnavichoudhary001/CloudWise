'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cloud, GitCompare, FolderClock, BookOpen, Calculator, Activity } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Advisor', icon: Calculator },
  { href: '/scenarios', label: 'Saved Scenarios', icon: FolderClock },
  { href: '/compare', label: 'Compare', icon: GitCompare },
  { href: '/how-we-decide', label: 'How We Decide', icon: BookOpen },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      {/* Subtle top brand accent bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 tracking-tight text-lg">
                CloudWise
              </span>
              <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border border-slate-200">
                v1.0
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-500 hidden sm:block">
              ABES Cloud Cost &amp; Model Advisor
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3 min-w-0">
          <nav className="flex items-center gap-1 overflow-x-auto thin-scroll p-1 rounded-xl bg-slate-100/80 border border-slate-200/70">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active =
                href === '/'
                  ? pathname === '/'
                  : pathname === href ||
                    (href === '/scenarios' && pathname.startsWith('/scenario/'));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <Link
            href="/health"
            target="_blank"
            title="Check /health JSON endpoint"
            className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold hover:bg-emerald-100 transition-colors shrink-0"
          >
            <Activity className="w-3.5 h-3.5" />
            <span>API Ready</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
