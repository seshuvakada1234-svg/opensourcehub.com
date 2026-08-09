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
    <div className="min-h-screen bg-black text-zinc-100 font-sans pb-24">
      {/* Header Banner */}
      <div className="border-b border-zinc-800 bg-zinc-900/40 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-4xl mx-auto space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5" />
            Get in Touch
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Contact OpenSourceHub
          </h1>
          <p className="text-sm text-zinc-300 max-w-2xl">
            Have questions about our open-source AI search engine, feedback, or technical inquiry? Reach out directly to our team.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        
        {/* Contact Email Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* General Inquiries Card */}
          <div className="bg-zinc-900/80 border border-zinc-800 hover:border-zinc-600 transition-all rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-black border border-zinc-800 flex items-center justify-center text-white">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-white">General & Business Inquiries</h2>
            <p className="text-xs text-zinc-300 leading-relaxed">
              For general questions, project index submissions, partnership suggestions, or feedback about OpenSourceHub.
            </p>
            <div className="pt-2">
              <span className="text-[11px] text-zinc-400 block font-medium">Email Us:</span>
              <a 
                href="mailto:contact@opensourcehub.in" 
                className="text-sm font-mono font-bold text-white underline inline-flex items-center gap-1.5 mt-0.5"
              >
                <Mail className="w-3.5 h-3.5" />
                contact@opensourcehub.in
              </a>
            </div>
          </div>

          {/* Technical Support Card */}
          <div className="bg-zinc-900/80 border border-zinc-800 hover:border-zinc-600 transition-all rounded-2xl p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-black border border-zinc-800 flex items-center justify-center text-white">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-white">Technical Support & Assistance</h2>
            <p className="text-xs text-zinc-300 leading-relaxed">
              For reporting broken repository links, search indexing issues, API questions, or technical troubleshooting.
            </p>
            <div className="pt-2">
              <span className="text-[11px] text-zinc-400 block font-medium">Email Us:</span>
              <a 
                href="mailto:support@opensourcehub.in" 
                className="text-sm font-mono font-bold text-white underline inline-flex items-center gap-1.5 mt-0.5"
              >
                <Mail className="w-3.5 h-3.5" />
                support@opensourcehub.in
              </a>
            </div>
          </div>

        </div>

        {/* Contact Form */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-white" />
              Send Us a Message
            </h2>
            <p className="text-xs text-zinc-400">
              Fill out the form below and your message will be forwarded to our team.
            </p>
          </div>

          {submitted ? (
            <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-white mx-auto" />
              <h3 className="text-base font-bold text-white">Thank You for Your Message!</h3>
              <p className="text-xs text-zinc-300 max-w-md mx-auto">
                We have received your message. You can also reach us directly anytime at <a href="mailto:contact@opensourcehub.in" className="text-white font-mono underline">contact@opensourcehub.in</a>.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 bg-white text-black hover:bg-zinc-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jane Doe"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-white transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Your Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@example.com"
                    className="w-full bg-black border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Inquiry Topic</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-black border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-white transition-colors"
                >
                  <option value="general">General Inquiry (contact@opensourcehub.in)</option>
                  <option value="support">Technical Support (support@opensourcehub.in)</option>
                  <option value="submission">Project Index Request</option>
                  <option value="feedback">Platform Feedback</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="How can we help you?"
                  className="w-full bg-black border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-white transition-colors resize-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Message
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Transparency Box */}
        <div className="bg-black border border-zinc-800/80 rounded-2xl p-5 text-center text-xs text-zinc-400 space-y-1">
          <p className="font-semibold text-zinc-300">OpenSourceHub Transparency Notice</p>
          <p>
            We operate as an independent open-source search index. We do not sell user inquiries or share email addresses with third-party advertisers.
          </p>
        </div>

      </div>
    </div>
  );
};
