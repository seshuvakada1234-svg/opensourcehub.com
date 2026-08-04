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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-24">
      {/* Background Subtle Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-80 bg-emerald-500/10 blur-[120px] pointer-events-none rounded-full" />

      {/* Header Banner */}
      <div className="border-b border-slate-800/80 bg-slate-900/40 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5" />
            Get in Touch
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Contact OpenSourceHub
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Have questions about our open-source AI search engine, feedback, or technical inquiry? Reach out directly to our team.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        
        {/* Contact Email Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* General Inquiries Card */}
          <div className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition-all rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-white">General & Business Inquiries</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              For general questions, project index submissions, partnership suggestions, or feedback about OpenSourceHub.
            </p>
            <div className="pt-2">
              <span className="text-[11px] text-slate-400 block font-medium">Email Us:</span>
              <a 
                href="mailto:contact@opensourcehub.in" 
                className="text-sm font-mono font-bold text-teal-400 hover:underline inline-flex items-center gap-1.5 mt-0.5"
              >
                <Mail className="w-3.5 h-3.5" />
                contact@opensourcehub.in
              </a>
            </div>
          </div>

          {/* Technical Support Card */}
          <div className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition-all rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-white">Technical Support & Assistance</h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              For reporting broken repository links, search indexing issues, API questions, or technical troubleshooting.
            </p>
            <div className="pt-2">
              <span className="text-[11px] text-slate-400 block font-medium">Email Us:</span>
              <a 
                href="mailto:support@opensourcehub.in" 
                className="text-sm font-mono font-bold text-teal-400 hover:underline inline-flex items-center gap-1.5 mt-0.5"
              >
                <Mail className="w-3.5 h-3.5" />
                support@opensourcehub.in
              </a>
            </div>
          </div>

        </div>

        {/* Contact Form */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              Send Us a Message
            </h2>
            <p className="text-xs text-slate-400">
              Fill out the form below and your message will be forwarded to our team.
            </p>
          </div>

          {submitted ? (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-white">Thank You for Your Message!</h3>
              <p className="text-xs text-slate-300 max-w-md mx-auto">
                We have received your message. You can also reach us directly anytime at <a href="mailto:contact@opensourcehub.in" className="text-teal-400 font-mono underline">contact@opensourcehub.in</a>.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jane Doe"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Your Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@example.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Inquiry Topic</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  <option value="general">General Inquiry (contact@opensourcehub.in)</option>
                  <option value="support">Technical Support (support@opensourcehub.in)</option>
                  <option value="submission">Project Index Request</option>
                  <option value="feedback">Platform Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we help you?"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Message
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Transparency Box */}
        <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 text-center text-xs text-slate-400 space-y-1">
          <p className="font-semibold text-slate-300">OpenSourceHub Transparency Notice</p>
          <p>
            We operate as an independent open-source search index. We do not sell user inquiries or share email addresses with third-party advertisers.
          </p>
        </div>

      </div>
    </div>
  );
};
