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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-black border border-zinc-800 flex items-center justify-center mx-auto text-white">
            <User className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">Sign In to OpenSourceHub</h2>
          <p className="text-xs text-zinc-400">
            Bookmark your favorite models, submit open source repos, rate tools, and post reviews.
          </p>
        </div>

        {/* OAuth Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-black border border-zinc-800 hover:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-200 hover:text-white transition-colors cursor-pointer"
          >
            <img src="https://api.iconify.design/logos:google-icon.svg" alt="" className="w-4 h-4" />
            <span>Continue with Google</span>
          </button>

          <button
            onClick={handleGithubLogin}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-black border border-zinc-800 hover:border-zinc-700 rounded-xl text-xs font-semibold text-zinc-200 hover:text-white transition-colors cursor-pointer"
          >
            <Github className="w-4 h-4 text-white" />
            <span>Continue with GitHub</span>
          </button>
        </div>

        <div className="relative text-center text-xs text-zinc-500">
          <span className="bg-zinc-900 px-2 relative z-10">or sign in with email</span>
          <div className="absolute top-1/2 inset-x-0 border-t border-zinc-800" />
        </div>

        {/* Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block text-zinc-400 mb-1">Your Name</label>
            <input
              type="text"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-white"
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="contact@opensourcehub.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-white hover:bg-zinc-200 text-black rounded-xl font-bold transition-all cursor-pointer"
          >
            Sign In / Register
          </button>
        </form>
      </div>
    </div>
  );
};
