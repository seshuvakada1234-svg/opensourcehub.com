import React, { useState } from 'react';
import { X, User, Github } from 'lucide-react';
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
      email: 'contact@opensourcehub.in',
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
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer p-1"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-1.5 pt-1">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center mx-auto text-teal-700">
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Sign In to OpenSourceHub</h2>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Bookmark your favorite models, submit open source repos, rate tools, and post reviews.
          </p>
        </div>

        {/* OAuth Buttons */}
        <div className="space-y-2">
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer shadow-2xs"
          >
            <img src="https://api.iconify.design/logos:google-icon.svg" alt="" className="w-4 h-4" />
            <span>Continue with Google</span>
          </button>

          <button
            onClick={handleGithubLogin}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer shadow-2xs"
          >
            <Github className="w-4 h-4 text-white" />
            <span>Continue with GitHub</span>
          </button>
        </div>

        <div className="relative text-center text-[11px] text-slate-400">
          <span className="bg-white px-2 relative z-10">or sign in with email</span>
          <div className="absolute top-1/2 inset-x-0 border-t border-slate-100" />
        </div>

        {/* Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-600 font-medium mb-1">Your Name</label>
            <input
              type="text"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="contact@opensourcehub.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500 shadow-2xs"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold transition-colors cursor-pointer shadow-2xs mt-1"
          >
            Sign In / Register
          </button>
        </form>
      </div>
    </div>
  );
};
