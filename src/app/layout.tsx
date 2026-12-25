import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'CloudWise — Cloud Service-Model & Cost Advisor',
  description:
    'ABES Cloud Hackathon 2026 (Problem 2): Recommend IaaS, PaaS, or SaaS and deployment model, compare monthly costs on the ABES Cloud rate card, and simulate 24-hour elastic scaling.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              <strong className="font-semibold text-slate-700">CloudWise</strong> · Problem 2 ·
              Fundamental Cloud Computing (25VA302) · ABES Engineering College
            </p>
            <p>All prices use the fictional ABES Cloud rate card. Nothing is actually billed.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
