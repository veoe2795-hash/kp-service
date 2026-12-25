import Link from 'next/link';
import { ArrowLeft, EyeOff } from 'lucide-react';

export function DisabledTabView({ pageName }: { pageName: string }) {
  return (
    <section className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
          <EyeOff className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-[#0A0B26]">{pageName} is currently hidden</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          This section has been temporarily disabled by the website administrator. All settings and content remain safely saved.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E6007A] text-white text-sm font-bold hover:opacity-95 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
