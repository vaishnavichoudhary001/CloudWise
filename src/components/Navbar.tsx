'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Cloud, GitCompare, FolderClock, BookOpen, Calculator } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Advisor', icon: Calculator },
  { href: '/scenarios', label: 'Saved Scenarios', icon: FolderClock },
  { href: '/compare', label: 'Compare', icon: GitCompare },
  { href: '/how-we-decide', label: 'How We Decide', icon: BookOpen },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="font-bold text-slate-900 tracking-tight text-lg block">CloudWise</span>
            <span className="text-[11px] font-medium text-slate-500 hidden sm:block">
              ABES Cloud Cost &amp; Model Advisor
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto thin-scroll">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active =
              href === '/'
                ? pathname === '/'
                : pathname === href || (href === '/scenarios' && pathname.startsWith('/scenario/'));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
