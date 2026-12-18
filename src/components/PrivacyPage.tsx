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
            Last Updated: December 18, 2026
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
            OpenSourceHub provides search and comparison tools for developers and researchers. This policy describes browser storage, external services, advertising and technical request information.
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
            <li><strong className="text-slate-900">Search Queries:</strong> Natural language text submitted in the search bar is processed in memory to filter and rank relevant open-source projects. Search requests may include technical connection information. Avoid entering personal or confidential information.</li>
            <li><strong className="text-slate-900">Browser Storage (localStorage):</strong> Non-sensitive user preferences—such as bookmarked repositories, model favorites, and UI display settings—are stored locally on your device in standard web localStorage.</li>
            <li><strong className="text-slate-900">Server Request Logs:</strong> Standard web server logs (IP addresses, user-agent headers, and request timestamps) may be processed for network security, rate limiting and service operation. Retention depends on the hosting and security providers.</li>
          </ul>
        </section>

        {/* 2. Practices We DO NOT Perform */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-teal-700 border-b border-slate-100 pb-3">
            <EyeOff className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">2. Privacy and Advertising</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">Search privacy</span>
              Do not enter passwords, private source code or other sensitive information into search fields.
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">Advertising personalization</span>
              Google and its advertising partners may use cookies, IP addresses and device identifiers for ad delivery, measurement and personalization, subject to applicable consent requirements.
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">No Mandatory Registration</span>
              Search and model comparison functions do not require account creation or personal identity submission.
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-0.5">Third-party advertising</span>
              Google AdSense is integrated on this site. Third-party vendors, including Google, may use cookies to serve ads based on prior visits to this or other websites. Learn more at <a className="text-teal-700 underline" href="https://policies.google.com/technologies/partner-sites">Google partner-site privacy information</a>.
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

        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3 text-sm text-slate-600">
          <h2 className="text-base font-bold text-slate-900">4. Advertising choices and consent</h2>
          <p>Where required, advertising consent must be obtained through the site's consent message. If a consent message is available, use its privacy choices to manage or withdraw consent. Browser settings can also restrict or delete cookies, but are not a substitute for required consent.</p>
          <p>Manage Google ad personalization at <a className="text-teal-700 underline" href="https://myadcenter.google.com/">My Ad Center</a>. Advertising partners may offer additional choices at <a className="text-teal-700 underline" href="https://www.aboutads.info/choices/">Digital Advertising Alliance</a>.</p>
          <p>Contact us to ask about access, correction or deletion of personal information, subject to applicable law and service-provider retention requirements.</p>
        </section>
        {/* 5. Privacy Contact */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-2 text-teal-700 border-b border-slate-100 pb-3">
            <Mail className="w-4 h-4 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">5. Privacy Contact</h2>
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
