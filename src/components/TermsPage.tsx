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
    <div className="min-h-screen text-slate-800 font-sans pb-24">
      {/* Header Banner */}
      <div className="border-b border-slate-200/90 bg-white px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5 text-amber-600" />
            Terms of Service
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-500">
            Effective Date: August 2026
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">

        {/* Overview Box */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-2.5 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-600" />
            Overview of Terms
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            By accessing or using OpenSourceHub (the &quot;Platform&quot;), you agree to these Terms of Service. OpenSourceHub is an independent discovery search index for publicly available open-source software repositories, AI models, and developer tools. All third-party trademarks, repository names, and model weights remain the exclusive intellectual property of their respective creators under designated open-source licenses.
          </p>
        </div>

        {/* 1. Permissible Use */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-amber-700 border-b border-slate-100 pb-3">
            <CheckCircle2 className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">1. Use of Service</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            OpenSourceHub provides a search and discovery interface. Users agree to:
          </p>
          <ul className="text-xs text-slate-600 space-y-2 list-disc list-inside">
            <li>Use the search engine in compliance with applicable local and international laws.</li>
            <li>Refrain from automated scraping or denial-of-service activities that impair platform availability for other users.</li>
            <li>Not misrepresent OpenSourceHub as the owner, creator, or maintainer of third-party open-source projects.</li>
          </ul>
        </section>

        {/* 2. Open Source License Compliance */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-amber-700 border-b border-slate-100 pb-3">
            <Globe className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">2. Open Source Content & Attribution</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            OpenSourceHub indexes metadata provided publicly by GitHub, Hugging Face, PyPI, and npm. We do not claim ownership over indexed code, model weights, or documentation:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 pt-1">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <strong className="text-slate-900 block mb-0.5">GitHub Repositories:</strong>
              Indexed via GitHub REST API. Code remains subject to the original repository&apos;s license (MIT, Apache 2.0, GPL, etc.).
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <strong className="text-slate-900 block mb-0.5">Hugging Face Models:</strong>
              Indexed via Hugging Face Hub API. Model weight usage must comply with creator license terms.
            </div>
          </div>
        </section>

        {/* 3. User Responsibility for Licensing */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-amber-700 border-b border-slate-100 pb-3">
            <BookOpen className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">3. License Verification</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            While OpenSourceHub parses license badges for convenience (e.g. MIT, Apache-2.0, Llama-3.1), developers and organizations are responsible for verifying the full official LICENSE file in the source repository prior to commercial or production deployment.
          </p>
        </section>

        {/* 4. Disclaimer of Warranty */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-amber-700 border-b border-slate-100 pb-3">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">4. Warranty Disclaimer</h2>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed font-mono bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. OPENSOURCEHUB DISCLAIMS ALL WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          </p>
        </section>

        {/* 5. Contact Information */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-amber-700 border-b border-slate-100 pb-3">
            <Mail className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-slate-900">5. Questions & Contact</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            If you have questions regarding these Terms of Service or project listings, reach out directly:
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
