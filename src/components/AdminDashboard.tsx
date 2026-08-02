import React, { useState, useEffect } from 'react';
import { SubmissionItem, AnyItem, ModelItem, AgentItem, ProjectItem, CompanyItem } from '../types';
import { apiClient } from '../services/apiClient';
import {
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Cpu,
  Bot,
  FolderGit2,
  Building2,
  BarChart3,
  Clock,
  Sparkles
} from 'lucide-react';

interface AdminDashboardProps {
  allItems: AnyItem[];
  onRefreshData: () => void;
  lastSyncedAt: string;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  allItems,
  onRefreshData,
  lastSyncedAt
}) => {
  const [stats, setStats] = useState<any>(null);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [syncLog, setSyncLog] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState(false);

  // New item modal state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemType, setNewItemType] = useState<'model' | 'agent' | 'project'>('project');
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Dev Tools');
  const [newItemCompany, setNewItemCompany] = useState('Community');
  const [newItemRepoUrl, setNewItemRepoUrl] = useState('');

  const loadAdminData = async () => {
    try {
      const st = await apiClient.getAdminStats();
      const subs = await apiClient.getAdminSubmissions();
      setStats(st);
      setSubmissions(subs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    setSyncLog('Triggering 24-hour sync with GitHub REST/GraphQL and Hugging Face Hub APIs...');
    try {
      const res = await apiClient.triggerSync();
      setSyncLog(`Sync Success! Updated metrics at ${new Date(res.syncedAt).toLocaleTimeString()}`);
      onRefreshData();
      loadAdminData();
    } catch (err: any) {
      setSyncLog(`Sync Error: ${err?.message || 'Failed'}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await apiClient.approveSubmission(id);
      loadAdminData();
      onRefreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await apiClient.rejectSubmission(id);
      loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await fetch(`/api/items/${id}`, { method: 'DELETE' });
      onRefreshData();
      loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateNewItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const slug = newItemName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const baseItem: Partial<AnyItem> = {
      id: `${newItemType.slice(0, 3)}-${Date.now()}`,
      type: newItemType as any,
      name: newItemName,
      slug,
      logo: 'https://api.iconify.design/carbon:cube.svg',
      isOpenSource: true,
      company: newItemCompany,
      companyId: 'comp-community',
      category: newItemCategory,
      description: newItemDesc,
      updatedAt: new Date().toISOString(),
      tags: [newItemCategory]
    };

    if (newItemType === 'model') {
      (baseItem as any).downloads = 1000;
      (baseItem as any).likes = 50;
      (baseItem as any).contextLength = '128k';
      (baseItem as any).license = 'MIT';
      (baseItem as any).modelSizes = ['7B'];
      (baseItem as any).supportedLanguages = ['English'];
      (baseItem as any).supportsOllama = true;
      (baseItem as any).installation = { ollama: `ollama run ${slug}` };
      (baseItem as any).benchmarks = { mmlu: 80, humanEval: 82 };
      (baseItem as any).reviews = [];
      (baseItem as any).comments = [];
    } else if (newItemType === 'agent') {
      (baseItem as any).stars = 500;
      (baseItem as any).downloads = 2000;
      (baseItem as any).framework = 'TypeScript';
      (baseItem as any).supportedModels = ['DeepSeek R1', 'Claude 3.5'];
      (baseItem as any).installation = `npx ${slug}`;
      (baseItem as any).features = ['Autonomous terminal execution'];
      (baseItem as any).reviews = [];
      (baseItem as any).comments = [];
    } else {
      (baseItem as any).stars = 1200;
      (baseItem as any).forks = 240;
      (baseItem as any).language = 'TypeScript';
      (baseItem as any).license = 'MIT';
      (baseItem as any).contributorsCount = 10;
      (baseItem as any).latestRelease = { version: 'v1.0.0', date: new Date().toISOString().split('T')[0] };
      (baseItem as any).installation = `npm install ${slug}`;
      (baseItem as any).repoUrl = newItemRepoUrl;
      (baseItem as any).reviews = [];
      (baseItem as any).comments = [];
    }

    try {
      await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(baseItem)
      });
      setShowAddForm(false);
      setNewItemName('');
      setNewItemDesc('');
      onRefreshData();
      loadAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">Admin Operations Center</h1>
            <p className="text-xs text-slate-400">Manage directory items, approval queue, and 24h data sync.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="admin-btn-trigger-sync"
            onClick={handleTriggerSync}
            disabled={isSyncing}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing APIs...' : 'Run 24h Sync'}</span>
          </button>

          <button
            id="admin-btn-add-item"
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Item</span>
          </button>
        </div>
      </div>

      {syncLog && (
        <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs font-mono text-indigo-200">
          {syncLog}
        </div>
      )}

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-violet-400 text-xs font-bold">
            <span>Models</span>
            <Cpu className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.totalModels || 0}</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-cyan-400 text-xs font-bold">
            <span>Agents</span>
            <Bot className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.totalAgents || 0}</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-emerald-400 text-xs font-bold">
            <span>Projects</span>
            <FolderGit2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.totalProjects || 0}</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-amber-400 text-xs font-bold">
            <span>Companies</span>
            <Building2 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.totalCompanies || 0}</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-pink-400 text-xs font-bold">
            <span>Pending</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.pendingSubmissionsCount || 0}</p>
        </div>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-indigo-400 text-xs font-bold">
            <span>Views</span>
            <BarChart3 className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-white">{stats?.totalViews || 0}</p>
        </div>
      </div>

      {/* User Submissions Queue */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-400" />
          <span>User Submissions Queue</span>
        </h2>

        {submissions.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No submissions pending review.</p>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="p-4 bg-slate-950 border border-slate-800 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{sub.name}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                      {sub.type.toUpperCase()}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        sub.status === 'pending'
                          ? 'bg-amber-500/20 text-amber-300'
                          : sub.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {sub.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-slate-400">{sub.description}</p>
                  <p className="text-[11px] text-slate-500">
                    By {sub.submittedBy} • {sub.category}
                  </p>
                </div>

                {sub.status === 'pending' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleApprove(sub.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      onClick={() => handleReject(sub.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-600/30 hover:bg-red-600/50 text-red-300 border border-red-500/30 rounded-lg text-xs font-semibold"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Directory Content Table & Delete */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <FolderGit2 className="w-5 h-5 text-indigo-400" />
          <span>Manage Existing Directory Items ({allItems.length})</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 border-b border-slate-800 text-slate-400 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Category</th>
                <th className="p-3">License/Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {allItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-950/40">
                  <td className="p-3 font-semibold text-white flex items-center gap-2">
                    <img src={item.logo} alt="" className="w-4 h-4 object-contain" />
                    <span>{item.name}</span>
                  </td>
                  <td className="p-3 uppercase text-[10px] font-bold text-indigo-400">{item.type}</td>
                  <td className="p-3">{'category' in item ? item.category : 'N/A'}</td>
                  <td className="p-3 font-mono text-[11px]">
                    {'license' in item ? item.license : 'Verified'}
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Item */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white">Add Directory Item</h3>
              <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewItem} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Item Type</label>
                <select
                  value={newItemType}
                  onChange={(e) => setNewItemType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                >
                  <option value="project">Project / Framework</option>
                  <option value="model">AI Model / Open Weights</option>
                  <option value="agent">AI Agent / Autonomous Assistant</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. DeepSeek-Coder-V2"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  placeholder="Short overview..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Category</label>
                <input
                  type="text"
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Company / Creator</label>
                <input
                  type="text"
                  value={newItemCompany}
                  onChange={(e) => setNewItemCompany(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Repository URL (optional)</label>
                <input
                  type="url"
                  value={newItemRepoUrl}
                  onChange={(e) => setNewItemRepoUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-semibold">
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
