import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLogs, logout } from '../lib/api';
import { LogOut, Home } from 'lucide-react';

export default function AdminDashboard() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await getLogs();
        if (response.success) {
          setLogs(response.logs);
        }
      } catch (err) {
        setError('Failed to fetch recognition logs. Are you sure you have admin privileges?');
        if (err.response?.status === 401 || err.response?.status === 403) {
          navigate('/login');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredLogs = logs
    .filter(log => {
      if (!selectedDate) return true;
      const logDate = new Date(log.recognizedAt).toISOString().split('T')[0];
      return logDate === selectedDate;
    })
    .sort((a, b) => new Date(b.recognizedAt) - new Date(a.recognizedAt))
    .slice(0, 10);

  return (
    <div className="bg-background min-h-screen font-body-md text-body-md text-on-surface antialiased overflow-x-hidden">
      <div className="fixed top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-20"></div>
      
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full bg-primary/5 blur-[120px]"></div>
          <div className="absolute bottom-[20%] right-[5%] w-[500px] h-[500px] rounded-full bg-tertiary-container/5 blur-[150px]"></div>
      </div>

      <nav className="relative z-10 w-full border-b border-outline-variant/40 bg-surface-container/30 backdrop-blur-xl">
        <div className="px-lg py-md flex justify-between items-center max-w-[1600px] mx-auto">
          <div className="flex items-center gap-md">
            <div className="w-10 h-10 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center shadow-[inset_0_0_10px_rgba(76,215,246,0.1)]">
              <span className="material-symbols-outlined text-primary text-xl">admin_panel_settings</span>
            </div>
            <div>
              <h1 className="font-h3 text-[20px] font-semibold tracking-wide text-on-surface">SYS_ADMIN</h1>
              <p className="font-data-mono text-[11px] tracking-widest text-primary">SMARTVISION // COMMAND</p>
            </div>
          </div>
          <div className="flex items-center gap-md">
            <button onClick={() => navigate('/')} className="px-md py-sm rounded border border-outline-variant hover:border-primary/50 hover:bg-primary/10 transition-colors flex items-center gap-xs font-label-caps text-label-caps">
                <span className="material-symbols-outlined text-sm">home</span>
                WORKSPACE
            </button>
            <div className="h-6 w-px bg-outline-variant/50"></div>
            <button onClick={handleLogout} className="px-md py-sm rounded border border-error/30 hover:border-error hover:bg-error/10 text-error transition-colors flex items-center gap-xs font-label-caps text-label-caps">
              <span className="material-symbols-outlined text-sm">power_settings_new</span>
              DISCONNECT
            </button>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-[1600px] mx-auto p-lg lg:p-xl flex flex-col gap-lg">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-md mb-md">
          <div>
            <h2 className="font-h2 text-h2 text-on-surface mb-xs">Audit Logs</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Real-time surveillance and identification records.</p>
          </div>
          <div className="flex flex-wrap gap-md items-center">
            <div className="flex items-center gap-sm bg-surface-container/50 border border-outline-variant rounded px-sm py-xs">
              <span className="material-symbols-outlined text-outline text-sm">calendar_month</span>
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-on-surface font-data-mono text-sm focus:outline-none [color-scheme:dark]"
              />
              {selectedDate && (
                <button 
                  onClick={() => setSelectedDate('')}
                  className="text-outline hover:text-error transition-colors flex items-center"
                  title="Clear Date Filter"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              )}
            </div>
            <div className="flex items-center gap-xs px-sm py-xs bg-surface-container rounded border border-outline-variant">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
                <span className="font-data-mono text-label-caps text-outline">LIVE FEED</span>
            </div>
          </div>
        </header>

        {error && (
          <div className="p-4 bg-error/10 border border-error/30 rounded text-error text-sm">
            {error}
          </div>
        )}

        <section className="glass-border-gradient rounded-xl bg-surface-container-low/50 backdrop-blur-md overflow-hidden relative">
          <div className="laser-scan-line"></div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surface-container-high/50 border-b border-outline-variant/50">
                  <th className="px-lg py-md font-label-caps text-label-caps text-outline w-48">TIMESTAMP</th>
                  <th className="px-lg py-md font-label-caps text-label-caps text-outline">BIOMETRIC MATCHES & CONFIDENCE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {isLoading ? (
                  <tr>
                    <td colSpan="2" className="px-lg py-[100px] text-center">
                      <div className="inline-block animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mb-4"></div>
                      <p className="font-data-mono text-body-sm text-on-surface-variant">FETCHING SECURE LOGS...</p>
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="2" className="px-lg py-xl text-center font-data-mono text-body-sm text-on-surface-variant">
                      NO RECOGNITION EVENTS LOGGED{selectedDate ? ` ON ${selectedDate}` : ''}
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-surface-container/40 transition-colors group">
                      <td className="px-lg py-md align-top">
                        <div className="font-data-mono text-[13px] text-on-surface-variant group-hover:text-primary transition-colors">
                          {new Date(log.recognizedAt).toLocaleString()}
                        </div>
                      </td>
                      <td className="px-lg py-md">
                        <div className="flex flex-wrap gap-sm">
                          {log.faces.map((face, idx) => {
                            const isUnknown = face.name === 'Unknown';
                            return (
                              <div key={idx} className={`flex items-center gap-xs px-sm py-1 rounded border ${isUnknown ? 'bg-error/10 border-error/30 text-error' : 'bg-tertiary/10 border-tertiary/30 text-tertiary'}`}>
                                <span className="material-symbols-outlined text-[14px]">
                                  {isUnknown ? 'warning' : 'verified_user'}
                                </span>
                                <span className="font-body-sm text-sm font-medium">{face.name}</span>
                                {!isUnknown && (
                                  <>
                                    <span className="w-px h-3 bg-tertiary/30"></span>
                                    <span className="font-data-mono text-xs opacity-80">{(face.confidence * 100).toFixed(1)}%</span>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
