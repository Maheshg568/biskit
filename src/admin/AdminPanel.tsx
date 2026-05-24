import { useState, useEffect, FormEvent } from 'react';
import { ShieldCheck, LogOut, RefreshCw, Trash2 } from 'lucide-react';

interface Session {
  id: string;
  name: string;
  page2Message: string;
  page3Message: string;
  pageReached: number;
  timestamp: string;
}

interface AdminPanelProps {
  onClose: () => void;
}

export default function AdminPanel({ onClose }: AdminPanelProps) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [passcode, setPasscode] = useState(() => sessionStorage.getItem('admin_pass') || "");
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [error, setError] = useState("");

  const fetchSessions = async () => {
    if (!passcode) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/sessions', {
        headers: { 'x-admin-password': passcode }
      });
      
      if (res.status === 401) {
        setIsAuthorized(false);
        setError("Invalid passcode ❌");
        sessionStorage.removeItem('admin_pass');
      } else if (!res.ok) {
        setError(`Server error: ${res.status}. Check Vercel logs.`);
      } else {
        const data = await res.json();
        setSessions(data);
        setIsAuthorized(true);
        setError("");
        sessionStorage.setItem('admin_pass', passcode);
      }
    } catch (e) {
      console.error("Failed to fetch sessions", e);
      setError("Connection failed. Check if API is routing correctly.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    fetchSessions();
  };

  useEffect(() => {
    if (passcode && !isAuthorized) {
      fetchSessions();
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      const interval = setInterval(fetchSessions, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthorized, passcode]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this session?")) return;
    try {
      await fetch(`/api/sessions/${id}`, { 
        method: 'DELETE',
        headers: { 'x-admin-password': passcode }
      });
      setSessions(prev => prev.filter(s => s.id !== id));
    } catch (e) {
      console.error("Delete failed", e);
    }
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-neutral-900 text-white flex items-center justify-center p-8 fixed inset-0 z-[100]">
        <div className="w-full max-w-sm bg-neutral-800 p-8 rounded-3xl border border-white/5 shadow-2xl text-center">
          <ShieldCheck className="text-emerald-400 mx-auto mb-6" size={48} />
          <h2 className="text-2xl font-bold mb-2">Admin Entry</h2>
          <p className="text-neutral-500 text-sm mb-8">Please enter the secret passcode</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Passcode..."
              autoFocus
              className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-4 text-center text-xl tracking-[0.5em] focus:border-emerald-500/50 outline-none transition-all"
            />
            {error && <p className="text-rose-400 text-sm font-bold">{error}</p>}
            <div className="flex gap-3">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 py-4 bg-neutral-700 hover:bg-neutral-600 rounded-xl font-bold transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="flex-3 py-4 bg-emerald-500 hover:bg-emerald-400 text-neutral-900 rounded-xl font-bold transition-all"
              >
                Access Log
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-900 text-white p-8 font-sans overflow-auto fixed inset-0 z-[100]">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <ShieldCheck className="text-emerald-400" size={32} />
            <h1 className="text-3xl font-bold tracking-tight">Admin Activity Log</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={fetchSessions}
              className="p-2 text-neutral-400 hover:text-white transition-colors"
              title="Refresh"
            >
              <RefreshCw size={20} className={isLoading ? "animate-spin" : ""} />
            </button>
            <button 
              onClick={onClose}
              className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-neutral-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4">
            {sessions.map((s) => (
              <div key={s.id} className="bg-neutral-800 p-6 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col gap-4 relative group text-left">
                <button 
                  onClick={() => handleDelete(s.id)}
                  className="absolute top-6 right-6 text-neutral-500 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={18} />
                </button>

                <div className="flex justify-between items-start pr-10">
                  <div>
                    <h4 className="text-lg font-bold text-emerald-400">{s.name} <span className="text-neutral-500 font-normal text-sm ml-2">#{s.id.slice(-4)}</span></h4>
                    <p className="text-xs text-neutral-500">
                      Last Update: {new Date(s.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-mono transition-colors ${s.pageReached === 3 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-neutral-700 text-neutral-300'}`}>
                    Progress: {s.pageReached}/3
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Page 2 Reply</span>
                    {s.page2Message ? (
                      <div className="bg-neutral-900/50 p-4 rounded-xl border border-white/5 italic text-emerald-100/80">
                        "{s.page2Message}"
                      </div>
                    ) : (
                      <div className="text-neutral-600 text-sm italic pl-4 border-l border-white/5">No reply yet...</div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Page 3 Final Message</span>
                    {s.page3Message ? (
                      <div className="bg-neutral-900/50 p-4 rounded-xl border border-emerald-500/20 italic text-emerald-100/80 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
                        "{s.page3Message}"
                      </div>
                    ) : (
                      <div className="text-neutral-600 text-sm italic pl-4 border-l border-white/5">Waiting for final message...</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {sessions.length === 0 && !isLoading && (
              <div className="text-center py-20 text-neutral-500 italic">No activity recorded yet. Use the site dummy to see logs here.</div>
            )}
            
            {isLoading && sessions.length === 0 && (
              <div className="text-center py-20 text-neutral-400 animate-pulse">Loading logs...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
