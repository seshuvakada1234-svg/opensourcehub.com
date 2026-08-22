import React from 'react';
import { 
  ShieldCheck, EyeOff, Database, Globe, 
  CheckCircle2, Mail
} from 'lucide-react';

interface PrivacyPageProps {
  onSelectTab: (tab: string, param?: string) => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onSelectTab }) => {
  return (
    <div className="min-h-screen text-slate-800 font-sans pb-24">
      {/* Header Banner */}
      <div className="border-b border-slate-200/90 bg-white px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            Privacy Policy
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500">
            Last Updated: August 2026
          </p>
        </div>
      </div>

      {/* Content Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">

        {/* Core Guarantee Callout */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-2 shadow-2xs">
          <div className="flex items-center gap-2 text-teal-800 font-bold text-sm sm:text-base">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            We Respect Your Privacy
          </div>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            OpenSourceHub <span className="text-slate-900 font-bold underline">never sells personal user data</span> or search histories. We operate a straightforward, privacy-respecting search engine designed for developers and researchers.
          </p>
        </div>

        {/* 1. Information Processing */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-teal-700 border-b border-slate-100 pb-3">
            <Database className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">1. Information Processing & Usage</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            OpenSourceHub processes minimal technical information required to deliver search query results:
          </p>
          <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
            <li><strong className="text-slate-900">Search Queries:</strong> Natural language text submitted in the search bar is processed in memory to filter and rank relevant open-source projects. Search terms are not tied to user accounts or personal identities.</li>
            <li><strong className="text-slate-900">Browser Storage (localStorage):</strong> Non-sensitive user preferences—such as bookmarked repositories, model favorites, and UI display settings—are stored locally on your device in standard web localStorage.</li>
            <li><strong className="text-slate-900">Server Request Logs:</strong> Standard web server logs (IP addresses, user-agent headers, and request timestamps) are processed transiently for network firewall protection, rate limiting, and DDoS prevention.</li>
          </ul>
        </section>

        {/* 2. Practices We DO NOT Perform */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-teal-700 border-b border-slate-100 pb-3">
            <EyeOff className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">2. What We Do NOT Do</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">No Data Selling</span>
              We never sell, rent, or monetize personal user search queries or browser storage contents.
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">No Profiling or Behavioral Tracking</span>
              We do not build behavioral advertising profiles based on what repositories or models you browse.
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">No Mandatory Registration</span>
              Search and model comparison functions do not require account creation or personal identity submission.
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">No Third-Party Advertising Pixels</span>
              We do not embed third-party advertising tracking scripts to track you across other websites.
            </div>
          </div>
        </section>

        {/* 3. External Links */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-teal-700 border-b border-slate-100 pb-3">
            <Globe className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">3. Outbound Third-Party Links</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            OpenSourceHub indexes metadata from public sources and provides direct outbound links to official platforms such as GitHub, Hugging Face Hub, PyPI, and npm. Clicking external links takes you to those external platforms, which operate under their own independent privacy policies.
          </p>
        </section>

        {/* 4. Privacy Contact */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-teal-700 border-b border-slate-100 pb-3">
            <Mail className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">4. Privacy Contact</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            If you have questions regarding this Privacy Policy or your data privacy, you can reach out directly via email:
          </p>
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-xs text-slate-600 space-y-1 font-mono">
            <div><strong className="text-slate-900 font-sans">General Inquiries:</strong> <a href="mailto:contact@opensourcehub.in" className="text-teal-700 underline">contact@opensourcehub.in</a></div>
            <div><strong className="text-slate-900 font-sans">Technical Support:</strong> <a href="mailto:support@opensourcehub.in" className="text-teal-700 underline">support@opensourcehub.in</a></div>
          </div>
        </section>

      </div>
    </div>
  );
};
