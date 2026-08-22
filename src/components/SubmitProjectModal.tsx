import React, { useState } from 'react';
import { X, PlusCircle, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../services/apiClient';

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail?: string;
}

export const SubmitProjectModal: React.FC<SubmitModalProps> = ({ isOpen, onClose, userEmail }) => {
  const [type, setType] = useState<'model' | 'agent' | 'project'>('project');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Autonomous Coder');
  const [company, setCompany] = useState('Community');
  const [repoUrl, setRepoUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [isOpenSource, setIsOpenSource] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    setLoading(true);
    try {
      await apiClient.submitProject({
        name,
        type,
        description,
        category,
        company,
        repoUrl,
        websiteUrl,
        isOpenSource,
        submittedBy: userEmail || 'contact@opensourcehub.in'
      });
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl relative text-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer p-1"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="text-center py-8 space-y-2.5">
            <CheckCircle2 className="w-10 h-10 text-teal-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-900">Project Submitted!</h3>
            <p className="text-xs text-slate-500">
              Thank you! Your submission is now in the Admin queue for review and auto-publishing.
            </p>
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-teal-700 font-bold text-sm">
                <PlusCircle className="w-4 h-4 text-teal-600" />
                <span>Submit New Open Source Project or Model</span>
              </div>
              <p className="text-xs text-slate-500">
                Submit an open weight model, agent framework, or GitHub tool to be indexed on OpenSourceHub.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
                >
                  <option value="project">Open Source Project / Library</option>
                  <option value="model">AI Model / Open Weights</option>
                  <option value="agent">AI Agent Framework</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Project / Model Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DeepSeek-R1-Distill or Dify.AI"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Short Overview</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Brief description of what this model or tool accomplishes..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 resize-none shadow-2xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Category</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">Company / Team</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">GitHub Repository Link</label>
                <input
                  type="url"
                  placeholder="https://github.com/org/repo"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Official Website Link</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isOpenSource}
                  onChange={(e) => setIsOpenSource(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-600 border-slate-300"
                />
                <span className="text-slate-600 font-medium">Open Source (Public Weights/Code)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors cursor-pointer shadow-2xs"
                >
                  {loading ? 'Submitting...' : 'Submit Project'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
