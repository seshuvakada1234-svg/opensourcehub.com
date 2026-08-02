import React, { useState } from 'react';
import { X, User, Github, Mail, ShieldCheck } from 'lucide-react';
import { UserUser } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: UserUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  if (!isOpen) return null;

  const handleGoogleLogin = () => {
    onLogin({
      id: `usr-google-${Date.now()}`,
      email: 'user.google@opensourcehub.dev',
      name: 'Google Developer',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GoogleUser',
      role: 'user',
      favorites: ['mod-deepseek-r1', 'prj-pingora'],
      submittedProjectIds: []
    });
    onClose();
  };

  const handleGithubLogin = () => {
    onLogin({
      id: `usr-github-${Date.now()}`,
      email: 'dev@github.com',
      name: 'Octocat Engineer',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Octocat',
      role: 'admin',
      favorites: ['agt-openhands', 'prj-pytorch'],
      submittedProjectIds: []
    });
    onClose();
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    onLogin({
      id: `usr-email-${Date.now()}`,
      email,
      name: name || email.split('@')[0],
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
      role: 'user',
      favorites: [],
      submittedProjectIds: []
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
            <User className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">Sign In to OpenSourceHub</h2>
          <p className="text-xs text-slate-400">
            Bookmark your favorite models, submit open source repos, rate tools, and post reviews.
          </p>
        </div>

        {/* OAuth Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <img src="https://api.iconify.design/logos:google-icon.svg" alt="" className="w-4 h-4" />
            <span>Continue with Google</span>
          </button>

          <button
            onClick={handleGithubLogin}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <Github className="w-4 h-4 text-teal-400" />
            <span>Continue with GitHub</span>
          </button>
        </div>

        <div className="relative text-center text-xs text-slate-500">
          <span className="bg-slate-900 px-2 relative z-10">or sign in with email</span>
          <div className="absolute top-1/2 inset-x-0 border-t border-slate-800" />
        </div>

        {/* Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Your Name</label>
            <input
              type="text"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="developer@opensourcehub.dev"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white rounded-xl font-semibold shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            Sign In / Register
          </button>
        </form>
      </div>
    </div>
  );
};
