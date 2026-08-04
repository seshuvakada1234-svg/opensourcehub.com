import React from 'react';
import { 
  ShieldCheck, EyeOff, Database, Globe, 
  CheckCircle2, Mail, Lock
} from 'lucide-react';

interface PrivacyPageProps {
  onSelectTab: (tab: string, param?: string) => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onSelectTab }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/3 w-96 h-96 bg-emerald-500/10 blur-[130px] pointer-events-none rounded-full" />

      {/* Header Banner */}
      <div className="border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            Privacy Policy
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-400">
            Last Updated: August 2026
          </p>
        </div>
      </div>

      {/* Content Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">

        {/* Core Guarantee Callout */}
        <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-teal-950/80 border border-emerald-500/40 rounded-2xl p-6 sm:p-8 space-y-3 shadow-xl">
          <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            We Respect Your Privacy
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            OpenSourceHub <span className="text-emerald-300 font-bold">never sells personal user data</span> or search histories. We operate a straightforward, privacy-respecting search engine designed for developers and researchers.
          </p>
        </div>

        {/* 1. Information Processing */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
            <Database className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">1. Information Processing & Usage</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            OpenSourceHub processes minimal technical information required to deliver search query results:
          </p>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside">
            <li><strong className="text-white">Search Queries:</strong> Natural language text submitted in the search bar is processed in memory to filter and rank relevant open-source projects. Search terms are not tied to user accounts or personal identities.</li>
            <li><strong className="text-white">Browser Storage (localStorage):</strong> Non-sensitive user preferences—such as bookmarked repositories, model favorites, and UI display settings—are stored locally on your device in standard web `localStorage`.</li>
            <li><strong className="text-white">Server Request Logs:</strong> Standard web server logs (IP addresses, user-agent headers, and request timestamps) are processed transiently for network firewall protection, rate limiting, and DDoS prevention.</li>
          </ul>
        </section>

        {/* 2. Practices We DO NOT Perform */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
            <EyeOff className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">2. What We Do NOT Do</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">No Data Selling</span>
              We never sell, rent, or monetize personal user search queries or browser storage contents.
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">No Profiling or Behavioral Tracking</span>
              We do not build behavioral advertising profiles based on what repositories or models you browse.
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">No Mandatory Registration</span>
              Search and model comparison functions do not require account creation or personal identity submission.
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">No Third-Party Advertising Pixels</span>
              We do not embed third-party advertising tracking scripts to track you across other websites.
            </div>
          </div>
        </section>

        {/* 3. External Links */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
            <Globe className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">3. Outbound Third-Party Links</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            OpenSourceHub indexes metadata from public sources and provides direct outbound links to official platforms such as GitHub, Hugging Face Hub, PyPI, and npm. Clicking external links takes you to those external platforms, which operate under their own independent privacy policies.
          </p>
        </section>

        {/* 4. Privacy Contact */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-emerald-400 border-b border-slate-800 pb-4">
            <Mail className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">4. Privacy Contact</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            If you have questions regarding this Privacy Policy or your data privacy, you can reach out directly via email:
          </p>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2 font-mono">
            <div><strong className="text-white font-sans">General Inquiries:</strong> <a href="mailto:contact@opensourcehub.in" className="text-teal-400 hover:underline">contact@opensourcehub.in</a></div>
            <div><strong className="text-white font-sans">Technical Support:</strong> <a href="mailto:support@opensourcehub.in" className="text-teal-400 hover:underline">support@opensourcehub.in</a></div>
          </div>
        </section>

      </div>
    </div>
  );
};
