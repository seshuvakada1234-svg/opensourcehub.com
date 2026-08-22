import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';

interface ContactPageProps {
  onSelectTab: (tab: string, param?: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onSelectTab }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'general',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen text-slate-800 font-sans pb-24">
      {/* Header Banner */}
      <div className="border-b border-slate-200/90 bg-white px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto space-y-2.5 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5 text-teal-600" />
            Get in Touch
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Contact OpenSourceHub
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
            Have questions about our open-source AI search engine, feedback, or technical inquiry? Reach out directly to our team.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Contact Email Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {/* General Inquiries Card */}
          <div className="bg-white border border-slate-200/90 hover:border-slate-300 transition-all rounded-xl p-5 space-y-2.5 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <MessageSquare className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">General & Business Inquiries</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              For general questions, project index submissions, partnership suggestions, or feedback about OpenSourceHub.
            </p>
            <div className="pt-1">
              <span className="text-[11px] text-slate-400 block font-medium">Email Us:</span>
              <a 
                href="mailto:contact@opensourcehub.in" 
                className="text-xs font-mono font-bold text-teal-700 hover:underline inline-flex items-center gap-1.5 mt-0.5"
              >
                <Mail className="w-3.5 h-3.5" />
                contact@opensourcehub.in
              </a>
            </div>
          </div>

          {/* Technical Support Card */}
          <div className="bg-white border border-slate-200/90 hover:border-slate-300 transition-all rounded-xl p-5 space-y-2.5 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700">
              <HelpCircle className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-bold text-slate-900">Technical Support & Assistance</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              For reporting broken repository links, search indexing issues, API questions, or technical troubleshooting.
            </p>
            <div className="pt-1">
              <span className="text-[11px] text-slate-400 block font-medium">Email Us:</span>
              <a 
                href="mailto:support@opensourcehub.in" 
                className="text-xs font-mono font-bold text-teal-700 hover:underline inline-flex items-center gap-1.5 mt-0.5"
              >
                <Mail className="w-3.5 h-3.5" />
                support@opensourcehub.in
              </a>
            </div>
          </div>

        </div>

        {/* Contact Form */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-6 sm:p-7 space-y-5 shadow-2xs">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600" />
              Send Us a Message
            </h2>
            <p className="text-xs text-slate-500">
              Fill out the form below and your message will be forwarded to our team.
            </p>
          </div>

          {submitted ? (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center space-y-2.5">
              <CheckCircle2 className="w-8 h-8 text-teal-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900">Thank You for Your Message!</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                We have received your message. You can also reach us directly anytime at <a href="mailto:contact@opensourcehub.in" className="text-teal-700 font-mono underline">contact@opensourcehub.in</a>.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-3.5 py-1.5 bg-slate-900 text-white hover:bg-slate-800 rounded-md text-xs font-semibold transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jane Doe"
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors shadow-2xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Your Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@example.com"
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Inquiry Topic</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors shadow-2xs"
                >
                  <option value="general">General Inquiry (contact@opensourcehub.in)</option>
                  <option value="support">Technical Support (support@opensourcehub.in)</option>
                  <option value="submission">Project Index Request</option>
                  <option value="feedback">Platform Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we help you?"
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 transition-colors resize-none shadow-2xs"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Message
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Transparency Box */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 text-center text-xs text-slate-500 space-y-0.5 shadow-2xs">
          <p className="font-semibold text-slate-700">OpenSourceHub Transparency Notice</p>
          <p>
            We operate as an independent open-source search index. We do not sell user inquiries or share email addresses with third-party advertisers.
          </p>
        </div>

      </div>
    </div>
  );
};
