import { Link } from '../context/RouterContext';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <Link href="/" className="font-display text-lg font-bold text-[#003366] dark:text-white">
              CalcQuick
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Fast, transparent online calculators and browser-local utilities designed with privacy, clarity, and mathematical accuracy.
            </p>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-500">
              calcquick.online · Client-side computation
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Calculator Directories
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/calculators/financial-calculators" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Financial Calculators</Link></li>
              <li><Link href="/calculators/health-calculators" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Fitness &amp; Health</Link></li>
              <li><Link href="/calculators/math-calculators" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Math &amp; Scientific</Link></li>
              <li><Link href="/tools/image-tools" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Image &amp; Media Tools</Link></li>
              <li><Link href="/tools/pdf-tools" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">PDF Document Tools</Link></li>
              <li><Link href="/tools/developer-tools" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Developer &amp; Converters</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Popular Calculators
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/calculators/scientific-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Scientific Calculator</Link></li>
              <li><Link href="/calculators/mortgage-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Mortgage Calculator</Link></li>
              <li><Link href="/calculators/auto-loan-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Auto Loan Calculator</Link></li>
              <li><Link href="/calculators/retirement-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Retirement Calculator</Link></li>
              <li><Link href="/calculators/bmi-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">BMI Calculator</Link></li>
              <li><Link href="/calculators/body-fat-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Body Fat Calculator</Link></li>
              <li><Link href="/calculators/fraction-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Fraction Calculator</Link></li>
              <li><Link href="/calculators/date-calculator" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Date Difference Calculator</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Editorial &amp; Trust
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">About CalcQuick</Link></li>
              <li><Link href="/methodology" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Methodology</Link></li>
              <li><Link href="/how-we-build-our-tools" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">How We Build Tools</Link></li>
              <li><Link href="/editorial-policy" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Editorial Policy</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Privacy Policy</Link></li>
              <li><Link href="/terms-of-use" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Terms of Use</Link></li>
              <li><Link href="/disclaimer" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Disclaimer</Link></li>
              <li><Link href="/contact" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Contact</Link></li>
              <li><Link href="/sitemap" className="font-medium text-[#23832b] dark:text-emerald-400 hover:underline">All Calculators &amp; Sitemap</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CalcQuick (calcquick.online). All calculations provide educational estimates.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/corrections-policy" className="hover:text-slate-800 dark:hover:text-slate-200">Corrections Policy</Link>
            <Link href="/guides" className="hover:text-slate-800 dark:hover:text-slate-200">Guides</Link>
            <Link href="/blog" className="hover:text-slate-800 dark:hover:text-slate-200">Blog</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
