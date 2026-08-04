import React from 'react';
import { 
  FileText, ShieldAlert, Scale, Globe, CheckCircle2, 
  Mail, BookOpen
} from 'lucide-react';

interface TermsPageProps {
  onSelectTab: (tab: string, param?: string) => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onSelectTab }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Background Subtle Glow */}
      <div className="absolute top-0 right-1/3 w-96 h-96 bg-emerald-500/10 blur-[130px] pointer-events-none rounded-full" />

      {/* Header Banner */}
      <div className="border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            Terms of Service
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-400">
            Effective Date: August 2026
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">

        {/* Overview Box */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-400" />
            Overview of Terms
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            By accessing or using OpenSourceHub (the &quot;Platform&quot;), you agree to these Terms of Service. OpenSourceHub is an independent discovery search index for publicly available open-source software repositories, AI models, and developer tools. All third-party trademarks, repository names, and model weights remain the exclusive intellectual property of their respective creators under designated open-source licenses.
          </p>
        </div>

        {/* 1. Permissible Use */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-amber-400 border-b border-slate-800 pb-4">
            <CheckCircle2 className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">1. Use of Service</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            OpenSourceHub provides a search and discovery interface. Users agree to:
          </p>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside">
            <li>Use the search engine in compliance with applicable local and international laws.</li>
            <li>Refrain from automated scraping or denial-of-service activities that impair platform availability for other users.</li>
            <li>Not misrepresent OpenSourceHub as the owner, creator, or maintainer of third-party open-source projects.</li>
          </ul>
        </section>

        {/* 2. Open Source License Compliance */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-amber-400 border-b border-slate-800 pb-4">
            <Globe className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">2. Open Source Content & Attribution</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            OpenSourceHub indexes metadata provided publicly by GitHub, Hugging Face, PyPI, and npm. We do not claim ownership over indexed code, model weights, or documentation:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300 pt-1">
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <strong className="text-white block mb-1">GitHub Repositories:</strong>
              Indexed via GitHub REST API. Code remains subject to the original repository&apos;s license (MIT, Apache 2.0, GPL, etc.).
            </div>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
              <strong className="text-white block mb-1">Hugging Face Models:</strong>
              Indexed via Hugging Face Hub API. Model weight usage must comply with creator license terms.
            </div>
          </div>
        </section>

        {/* 3. User Responsibility for Licensing */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-amber-400 border-b border-slate-800 pb-4">
            <BookOpen className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">3. License Verification</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            While OpenSourceHub parses license badges for convenience (e.g. MIT, Apache-2.0, Llama-3.1), developers and organizations are responsible for verifying the full official LICENSE file in the source repository prior to commercial or production deployment.
          </p>
        </section>

        {/* 4. Disclaimer of Warranty */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-amber-400 border-b border-slate-800 pb-4">
            <ShieldAlert className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">4. Warranty Disclaimer</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-mono bg-slate-950 p-4 rounded-xl border border-slate-800 text-amber-300/90">
            THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. OPENSOURCEHUB DISCLAIMS ALL WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          </p>
        </section>

        {/* 5. Contact Information */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-3 text-amber-400 border-b border-slate-800 pb-4">
            <Mail className="w-5 h-5" />
            <h2 className="text-lg font-bold text-white">5. Questions & Contact</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            If you have questions regarding these Terms of Service or project listings, reach out directly:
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
