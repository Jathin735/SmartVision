import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signup } from '../lib/api';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await signup(username, password, role);
      if (response.success) {
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background min-h-screen flex items-center justify-center relative overflow-hidden font-body-md text-body-md text-on-surface">
      {/* Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-secondary-container/10 rounded-full blur-[150px] pointer-events-none"></div>

      {/* Glass Container */}
      <main className="w-full max-w-[440px] px-lg py-xl bg-surface-container/20 backdrop-blur-[30px] border border-outline-variant/40 rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.5)] relative z-10 before:absolute before:inset-0 before:rounded-xl before:border before:border-transparent before:bg-gradient-to-br before:from-white/10 before:to-transparent before:[mask-image:linear-gradient(black,black)] before:pointer-events-none">
        <div className="relative z-20 flex flex-col items-center text-center mb-xl">
          <div className="w-16 h-16 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center mb-md shadow-[inset_0_0_15px_rgba(76,215,246,0.1)]">
            <span className="material-symbols-outlined text-primary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              admin_panel_settings
            </span>
          </div>
          <h3 className="font-label-caps text-label-caps text-primary uppercase tracking-widest mb-xs">SmartVision</h3>
          <h1 className="font-h2 text-h2 text-on-surface">Request Access</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-sm">Create an enterprise account.</p>
        </div>

        <form onSubmit={handleSignup} className="relative z-20 flex flex-col gap-lg">
          {error && (
            <div className="p-3 bg-error/10 border border-error/30 rounded text-error text-sm text-center">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-sm">
            <label className="font-label-caps text-label-caps text-on-surface-variant flex items-center gap-xs">
              Network ID
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-sm flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary transition-colors duration-300">
                  badge
                </span>
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-surface-dim border border-outline-variant rounded p-sm pl-[40px] font-data-mono text-data-mono text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
                placeholder="Choose a username"
              />
            </div>
          </div>

          <div className="flex flex-col gap-sm">
            <label className="font-label-caps text-label-caps text-on-surface-variant flex items-center gap-xs">
              Security Key
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-sm flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary transition-colors duration-300">
                  key
                </span>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-surface-dim border border-outline-variant rounded p-sm pl-[40px] font-data-mono text-data-mono text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)]"
                placeholder="Create a password"
              />
            </div>
          </div>

          <div className="flex flex-col gap-sm">
            <label className="font-label-caps text-label-caps text-on-surface-variant flex items-center gap-xs">
              Clearance Level
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-sm flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-outline group-focus-within:text-primary transition-colors duration-300">
                  security
                </span>
              </div>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-surface-dim border border-outline-variant rounded p-sm pl-[40px] font-data-mono text-data-mono text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all duration-300 shadow-[inset_0_2px_4px_rgba(0,0,0,0.2)] appearance-none"
              >
                <option value="user">Standard Agent</option>
                <option value="admin">System Administrator</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-sm py-md bg-gradient-to-r from-primary to-primary-container text-on-primary font-label-caps text-label-caps rounded flex justify-center items-center gap-sm shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 relative overflow-hidden"
          >
            <span className="relative z-10">{isLoading ? 'PROVISIONING...' : 'INITIALIZE ACCOUNT'}</span>
            <span className="material-symbols-outlined relative z-10 text-[18px]">
              person_add
            </span>
            <div className="absolute inset-0 bg-white/10 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        </form>

        <div className="relative z-20 mt-xl pt-lg border-t border-outline-variant/50 text-center">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Already authorized?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-primary hover:text-primary-fixed-dim font-medium transition-colors duration-200 underline decoration-primary/30 underline-offset-4"
            >
              Authenticate Here
            </button>
          </p>
        </div>
      </main>

      <div className="fixed top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-20"></div>
    </div>
  );
}
