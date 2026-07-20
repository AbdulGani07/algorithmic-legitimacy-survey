import React, { useState, useEffect } from 'react';
import {
  Lock, LayoutDashboard, ListFilter, Download, LogOut, Search,
  ChevronLeft, ChevronRight, AlertTriangle, CheckCircle, HelpCircle, FileSpreadsheet, Database, RefreshCw, X
} from 'lucide-react';
import { AdminStats, PaginatedResponses } from '../types.ts';
import { ALL_ITEMS } from '../surveyConfig.ts';

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Dashboard tabs: 'stats' | 'responses'
  const [activeTab, setActiveTab] = useState<'stats' | 'responses'>('stats');

  // Stats data
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState<boolean>(false);

  // Responses Grid Paginated list
  const [responsesData, setResponsesData] = useState<PaginatedResponses | null>(null);
  const [respLoading, setRespLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [flagFilter, setFlagFilter] = useState<string>('');

  // Response Details drill down modal
  const [selectedResponseId, setSelectedResponseId] = useState<string | null>(null);
  const [detailedResponse, setDetailedResponse] = useState<any | null>(null);
  const [detailsLoading, setDetailsLoading] = useState<boolean>(false);

  // Check auth on load
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/admin/me');
      const data = await res.json();
      setAuthenticated(data.authenticated);
      if (data.authenticated) {
        loadStats();
      }
    } catch (err) {
      setAuthenticated(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setLoginError('Please enter both username and password.');
      return;
    }
    setLoginError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok) {
        setAuthenticated(true);
        loadStats();
      } else {
        setLoginError(data.error || 'Invalid credentials.');
      }
    } catch (err) {
      setLoading(false);
      setLoginError('A network error occurred. Please try again.');
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      setAuthenticated(false);
      setUsername('');
      setPassword('');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const loadStats = async () => {
    setStatsLoading(true);
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      setStatsLoading(false);
      if (res.ok) {
        setStats(data);
      }
    } catch (err) {
      setStatsLoading(false);
    }
  };

  const loadResponses = async () => {
    setRespLoading(true);
    try {
      const url = `/api/admin/responses?page=${page}&limit=10&search=${encodeURIComponent(searchQuery)}&status=${statusFilter}&flag=${flagFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      setRespLoading(false);
      if (res.ok) {
        setResponsesData(data);
      }
    } catch (err) {
      setRespLoading(false);
    }
  };

  // Trigger responses reload when search, page, or filters change
  useEffect(() => {
    if (authenticated && activeTab === 'responses') {
      loadResponses();
    }
  }, [authenticated, activeTab, page, searchQuery, statusFilter, flagFilter]);

  // Handle detailed response modal loading
  const handleViewDetails = async (id: string) => {
    setSelectedResponseId(id);
    setDetailsLoading(true);
    try {
      const res = await fetch(`/api/admin/responses/${id}`);
      const data = await res.json();
      setDetailsLoading(false);
      if (res.ok) {
        setDetailedResponse(data);
      }
    } catch (err) {
      setDetailsLoading(false);
    }
  };

  const closeDetailsModal = () => {
    setSelectedResponseId(null);
    setDetailedResponse(null);
  };

  // Loading spinner during initial auth check
  if (authenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-sm font-medium text-slate-500 font-mono">Verifying secure admin channel...</p>
        </div>
      </div>
    );
  }

  // ==================== ADMIN LOGIN SCREEN ====================
  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-10 space-y-8 relative overflow-hidden" id="admin-login-card">
          <div className="absolute -right-20 -top-20 w-44 h-44 bg-blue-500 rounded-full blur-3xl opacity-10"></div>
          
          <div className="text-center relative z-10">
            <div className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center mx-auto mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-display font-bold text-gray-900">Researcher Sign In</h1>
            <p className="text-xs text-gray-500 mt-1 font-mono">SECURE ACCREDITED ACCESS ONLY</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 relative z-10">
            {loginError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium" id="login-error">
                {loginError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                id="input-username"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                id="input-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="btn-admin-login"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="text-center border-t border-gray-100 pt-6">
            <button
              onClick={onClose}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 focus:underline transition-colors cursor-pointer"
              id="btn-back-to-survey-login"
            >
              Return to Survey Landing Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RESEARCHER SECURED PANEL ====================
  return (
    <div className="min-h-screen bg-slate-50 pb-12 flex flex-col" id="admin-panel-layout">
      {/* Top Banner Navigation */}
      <header className="bg-slate-900 text-white shadow-sm h-16 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="w-5 h-5 text-indigo-400 shrink-0" />
            <div>
              <span className="text-xs font-bold tracking-widest text-indigo-400 font-mono block uppercase">Secure Administrative Core</span>
              <h1 className="text-sm font-semibold font-display truncate">Algorithmic Legitimacy Survey Console</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-indigo-300 hover:text-white hover:bg-white/10 rounded-lg transition-all cursor-pointer"
              id="btn-return-survey-from-admin"
            >
              Return to Public Survey
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all cursor-pointer"
              id="btn-logout"
            >
              <LogOut className="w-3.5 h-3.5" /> Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard Container */}
      <main className="max-w-7xl w-full mx-auto px-4 pt-8 flex-1 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex gap-2 p-1 bg-slate-200 rounded-xl shadow-inner shrink-0" id="admin-tab-nav">
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'stats' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              id="tab-stats"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Operational Summary
            </button>
            <button
              onClick={() => {
                setActiveTab('responses');
                setPage(1);
              }}
              className={`flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'responses' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              id="tab-responses"
            >
              <ListFilter className="w-3.5 h-3.5" /> Respondent List
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/admin/export/responses"
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition-all"
              id="btn-export-responses"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Answers CSV
            </a>
            <a
              href="/api/admin/export/quality"
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white rounded-xl shadow-sm transition-all"
              id="btn-export-quality"
            >
              <AlertTriangle className="w-3.5 h-3.5" /> Quality Flags CSV
            </a>
            <a
              href="/api/admin/export/dictionary"
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white rounded-xl shadow-sm transition-all"
              id="btn-export-dict"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Data Dictionary
            </a>
            <a
              href="/api/admin/backup"
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl shadow-sm transition-all"
              id="btn-download-db-backup"
            >
              <Database className="w-3.5 h-3.5" /> DB Backup
            </a>
          </div>
        </div>

        {/* ==================== DASHBOARD OPERATIONAL STATS TABS ==================== */}
        {activeTab === 'stats' && (
          <div className="space-y-8" id="tab-content-stats">
            {statsLoading ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-gray-100 flex flex-col items-center gap-3">
                <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
                <p className="text-xs text-slate-500 font-mono">Compiling operational metrics...</p>
              </div>
            ) : stats ? (
              <>
                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <span className="text-xs font-semibold text-slate-400 font-display uppercase tracking-wider block">Total Started</span>
                    <span className="text-3xl font-bold font-mono text-slate-950 block mt-1">{stats.started}</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <span className="text-xs font-semibold text-slate-400 font-display uppercase tracking-wider block">Total Submitted</span>
                    <span className="text-3xl font-bold font-mono text-emerald-600 block mt-1">{stats.submitted}</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <span className="text-xs font-semibold text-slate-400 font-display uppercase tracking-wider block">Withdrawn / Expired</span>
                    <span className="text-3xl font-bold font-mono text-slate-500 block mt-1">{stats.withdrawnOrExpired}</span>
                  </div>
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <span className="text-xs font-semibold text-slate-400 font-display uppercase tracking-wider block">Completion Rate</span>
                    <span className="text-3xl font-bold font-mono text-indigo-600 block mt-1">{stats.completionRate}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                  {/* Quality indicators sidebar */}
                  <div className="md:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
                    <h3 className="text-sm font-semibold font-display text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                      Response Quality Flags
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-600">Comprehension Check Failed (Both C1/C2 wrong):</span>
                        <span className="font-mono text-red-600 bg-red-50 px-2 py-0.5 rounded-md">{stats.comprehensionBothIncorrect}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-600">Attention Check Failed (QC1 failed):</span>
                        <span className="font-mono text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">{stats.attentionCheckFailed}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-600">Straight-lining Detected (Invariant SD = 0):</span>
                        <span className="font-mono text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">{stats.straightLiningFlagged}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-600">Speed Flagged (Completed too fast):</span>
                        <span className="font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">{stats.speedFlagged}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-slate-600">Duplicate Signal Flagged:</span>
                        <span className="font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">{stats.duplicateSignalFlagged}</span>
                      </div>
                      <div className="border-t border-gray-100 pt-4">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-800 font-bold">Median Answering Speed:</span>
                          <span className="font-mono text-indigo-700 font-bold">{stats.medianCompletionTime} seconds</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operational Timeline chart / tabular details & Eligibility logs */}
                  <div className="md:col-span-8 space-y-6">
                    {/* Eligibility Event counters block */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                      <h3 className="text-sm font-semibold font-display text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                        <X className="w-4 h-4 text-slate-400 shrink-0" />
                        Screened Ineligibility Reasons (Aggregate Screenout Logs)
                      </h3>
                      {stats.eligibilityCounters && stats.eligibilityCounters.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                          {stats.eligibilityCounters.map(row => {
                            const mapLabel: { [k: string]: string } = {
                              'under_18': 'Under 18 Years',
                              'outside_bangladesh': 'Reside Outside BD',
                              'declined_consent': 'Declined Consent'
                            };
                            return (
                              <div key={row.reason} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                <span className="text-xs font-medium text-slate-500">{mapLabel[row.reason] || row.reason}</span>
                                <span className="text-2xl font-bold font-mono block mt-1 text-slate-800">{row.total}</span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic mt-4">No aggregate eligibility screenouts recorded.</p>
                      )}
                    </div>

                    {/* Submission Log */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                      <h3 className="text-sm font-semibold font-display text-gray-900 border-b border-gray-100 pb-3">
                        Submissions Trend (Last 30 Days)
                      </h3>
                      {stats.submissionsByDate && stats.submissionsByDate.length > 0 ? (
                        <div className="mt-4 space-y-2 max-h-[160px] overflow-y-auto">
                          {stats.submissionsByDate.map(row => (
                            <div key={row.date} className="flex justify-between items-center text-xs border-b border-slate-50 pb-1 font-mono">
                              <span className="text-slate-600">{row.date}</span>
                              <span className="font-bold text-slate-900">{row.count} completed</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic mt-4">No submissions received yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-400 italic text-center p-8 bg-white border border-gray-100 rounded-2xl">Could not retrieve administrative stats indicators.</p>
            )}
          </div>
        )}

        {/* ==================== RESPONDENTS GRID DATATABLE TABS ==================== */}
        {activeTab === 'responses' && (
          <div className="space-y-6" id="tab-content-responses">
            {/* Search and Filters Toolbar */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:max-w-xs">
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search receipt code or ID..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="w-full h-11 pl-10 pr-4 border border-gray-300 rounded-xl bg-white text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  id="search-input"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-gray-500 shrink-0">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 px-3 border border-gray-300 rounded-xl bg-white text-xs font-semibold focus:ring-2 focus:ring-indigo-500"
                    id="filter-status"
                  >
                    <option value="">All Statuses</option>
                    <option value="in_progress">In Progress</option>
                    <option value="submitted">Submitted</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-gray-500 shrink-0">Quality Filter:</span>
                  <select
                    value={flagFilter}
                    onChange={(e) => {
                      setFlagFilter(e.target.value);
                      setPage(1);
                    }}
                    className="h-10 px-3 border border-gray-300 rounded-xl bg-white text-xs font-semibold focus:ring-2 focus:ring-indigo-500"
                    id="filter-quality"
                  >
                    <option value="">No Filter</option>
                    <option value="attention">Attention Failed (QC1 wrong)</option>
                    <option value="comprehension">Comprehension Failed</option>
                    <option value="straight_line">Straight Lining</option>
                    <option value="speed">Speed Flagged</option>
                    <option value="duplicate">Duplicate Signal</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Response Log Grid Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" id="responses-table-container">
              {respLoading ? (
                <div className="p-16 text-center flex flex-col items-center gap-3">
                  <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">Querying respondent lists...</p>
                </div>
              ) : responsesData && responsesData.responses.length > 0 ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50/50 border-b border-gray-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-display">
                          <th className="py-4 px-6">Receipt / Session ID</th>
                          <th className="py-4 px-6">Status</th>
                          <th className="py-4 px-6">Completion</th>
                          <th className="py-4 px-6">Started At</th>
                          <th className="py-4 px-6">Elapsed (s)</th>
                          <th className="py-4 px-6">Quality Warnings</th>
                          <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                        {responsesData.responses.map((row) => (
                          <tr key={row.id} className="hover:bg-slate-50/40">
                            <td className="py-4 px-6">
                              <span className="font-mono font-bold text-gray-900 block">
                                {row.receiptCode || 'DRAFT (Unsubmitted)'}
                              </span>
                              <span className="text-[10px] text-gray-400 font-mono block">{row.id}</span>
                            </td>
                            <td className="py-4 px-6">
                              <span className={`inline-flex px-2 py-0.5 text-[10px] font-bold rounded-md ${
                                row.status === 'submitted' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                              }`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="py-4 px-6 font-mono text-slate-700 font-bold">
                              {row.completionPercent}%
                            </td>
                            <td className="py-4 px-6 font-mono text-gray-400">
                              {row.startedAt.slice(0, 16).replace('T', ' ')}
                            </td>
                            <td className="py-4 px-6 font-mono text-gray-500">
                              {row.elapsedSeconds !== null ? row.elapsedSeconds : '--'}
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex flex-wrap gap-1.5">
                                {row.quality && row.quality.attentionCheckPassed === false && (
                                  <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold bg-amber-50 text-amber-700 rounded border border-amber-100">QC1 Fail</span>
                                )}
                                {row.quality && row.quality.bothComprehensionIncorrect && (
                                  <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold bg-red-50 text-red-700 rounded border border-red-100">Comp Fail</span>
                                )}
                                {row.quality && row.quality.straightLineFlag && (
                                  <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold bg-purple-50 text-purple-700 rounded border border-purple-100">Straightline</span>
                                )}
                                {row.duplicateSignal && (
                                  <span className="inline-flex px-1.5 py-0.5 text-[9px] font-bold bg-slate-100 text-slate-800 rounded border border-slate-200">Duplicate</span>
                                )}
                                {(!row.quality || (!row.quality.straightLineFlag && row.quality.attentionCheckPassed !== false && !row.quality.bothComprehensionIncorrect)) && !row.duplicateSignal && (
                                  <span className="text-gray-400 italic text-[11px]">- None -</span>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <button
                                onClick={() => handleViewDetails(row.id)}
                                className="px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-white hover:bg-indigo-600 border border-indigo-100 hover:border-indigo-600 rounded-lg shadow-sm transition-all cursor-pointer"
                                id={`btn-view-resp-${row.id}`}
                              >
                                Drill down
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="bg-slate-50 border-t border-gray-100 p-4 flex items-center justify-between" id="table-pagination">
                    <span className="text-xs text-slate-400 font-mono">
                      Showing page {page} of {Math.ceil(responsesData.total / 10) || 1} ({responsesData.total} items total)
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="p-2 border border-gray-200 hover:border-gray-300 bg-white hover:bg-slate-50 text-slate-600 rounded-lg shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        id="btn-page-prev"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setPage(p => p + 1)}
                        disabled={page >= Math.ceil(responsesData.total / 10)}
                        className="p-2 border border-gray-200 hover:border-gray-300 bg-white hover:bg-slate-50 text-slate-600 rounded-lg shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        id="btn-page-next"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-400 italic text-center p-16 font-display">No matching responses found.</p>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ==================== RESPONSE DRILL DOWN VIEW MODAL ==================== */}
      {selectedResponseId && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto" id="details-modal-overlay">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200" id="details-modal-box">
            <header className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 font-mono">
                <Database className="w-4 h-4 text-indigo-400" />
                <span className="font-bold text-sm">Response ID Details:</span>
                <span className="text-slate-400 font-medium select-all">{selectedResponseId}</span>
              </div>
              <button
                onClick={closeDetailsModal}
                className="p-1 hover:bg-white/10 rounded-lg transition-all text-slate-400 hover:text-white cursor-pointer"
                id="btn-close-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-8">
              {detailsLoading ? (
                <div className="py-20 text-center flex flex-col items-center gap-3">
                  <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
                  <p className="text-xs text-slate-500 font-mono">Retrieving database payload...</p>
                </div>
              ) : detailedResponse ? (
                <>
                  {/* Quality Summary section */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Response Quality Diagnostics</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
                      <div className="p-3 bg-white border border-gray-100 rounded-xl">
                        <span className="text-[10px] text-slate-400 block uppercase font-display">Receipt Code</span>
                        <span className="font-mono text-slate-800 font-bold block mt-1 select-all">{detailedResponse.receiptCode || 'DRAFT'}</span>
                      </div>
                      <div className="p-3 bg-white border border-gray-100 rounded-xl">
                        <span className="text-[10px] text-slate-400 block uppercase font-display">Comprehension Checks</span>
                        <span className={`font-mono block mt-1 ${detailedResponse.quality?.bothComprehensionIncorrect ? 'text-red-600' : 'text-emerald-600'}`}>
                          {detailedResponse.quality?.comprehensionCorrectCount}/2 correct
                        </span>
                      </div>
                      <div className="p-3 bg-white border border-gray-100 rounded-xl">
                        <span className="text-[10px] text-slate-400 block uppercase font-display">Attention QC1</span>
                        <span className={`font-mono block mt-1 ${detailedResponse.quality?.attentionCheckPassed ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {detailedResponse.quality?.attentionCheckPassed ? 'Passed (Agree)' : 'Failed'}
                        </span>
                      </div>
                      <div className="p-3 bg-white border border-gray-100 rounded-xl">
                        <span className="text-[10px] text-slate-400 block uppercase font-display">Straight lining</span>
                        <span className={`font-mono block mt-1 ${detailedResponse.quality?.straightLineFlag ? 'text-purple-600' : 'text-slate-500'}`}>
                          {detailedResponse.quality?.straightLineFlag ? 'Detected' : 'No (Normal)'}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs font-mono text-slate-500 italic flex items-center gap-2 bg-white/60 p-2.5 rounded-lg">
                      <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
                      <span><strong>Quality notes:</strong> {detailedResponse.quality?.qualityNotes || 'No quality exceptions logged.'}</span>
                    </p>
                  </div>

                  {/* Complete Question Answers Section */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-display border-b border-gray-100 pb-2">Full Question Answers Payload</h3>
                    
                    <div className="space-y-4 divide-y divide-gray-50 max-h-[300px] overflow-y-auto pr-2">
                      {ALL_ITEMS.map((item) => {
                        const val = detailedResponse.answers[item.code];
                        const textVal = Array.isArray(val) ? val.join('; ') : (val || '');

                        return (
                          <div key={item.code} className="pt-4 flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div className="space-y-0.5">
                              <span className="inline-flex px-1.5 py-0.5 rounded text-[10px] font-semibold font-mono bg-slate-100 text-slate-700">
                                {item.code}
                              </span>
                              <p className="text-xs font-medium text-slate-700 max-w-xl">{item.text}</p>
                            </div>
                            <span className="text-xs font-bold font-mono text-slate-900 bg-slate-50 border border-slate-100 px-3 py-1 rounded-lg shrink-0 max-w-[200px] break-words">
                              {textVal || <span className="text-slate-400 italic">None (blank)</span>}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-400 italic text-center py-10 font-display">Could not load response details.</p>
              )}
            </div>

            <footer className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-end gap-3 shrink-0">
              <button
                onClick={closeDetailsModal}
                className="px-5 py-2.5 text-xs font-bold text-slate-700 bg-white border border-gray-200 hover:border-gray-300 rounded-xl shadow-sm transition-all cursor-pointer"
                id="btn-close-detailed-modal"
              >
                Close details
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
