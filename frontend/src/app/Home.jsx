import { useState, useCallback } from 'react';
import WebcamCapture from '../components/WebcamCapture';
import RealTimeWebcam from '../components/RealTimeWebcam';
import UploadImage from '../components/UploadImage';
import ResultDisplay from '../components/ResultDisplay';
import MultiFaceResult from '../components/MultiFaceResult';
import { recognizeFace, recognizeAllFaces, getCurrentUser, logout } from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldAlert, UserPlus } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [view, setView] = useState('webcam');
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [multiFaceResult, setMultiFaceResult] = useState(null);

  const processImage = async (imageSrc) => {
    if (!imageSrc) return;

    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch(imageSrc);
      const blob = await response.blob();
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });

      const recognitionResult = await recognizeFace(file);
      setResult({
        success: recognitionResult.success,
        name: recognitionResult.name,
        confidence: recognitionResult.confidence,
        message: recognitionResult.message
      });
    } catch (error) {
      setResult({
        success: false,
        message: error.response?.data?.message || 'Recognition failed. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCapture = useCallback((imageSrc) => {
    setUploadedImage(null);
    setMultiFaceResult(null);
    processImage(imageSrc);
  }, []);

  const handleUpload = async (file) => {
    const imageUrl = URL.createObjectURL(file);
    setUploadedImage(imageUrl);
    setIsLoading(true);
    setMultiFaceResult(null);
    setResult(null);

    try {
      const recognitionResult = await recognizeAllFaces(file);
      setMultiFaceResult({
        success: recognitionResult.success,
        faces: recognitionResult.faces,
        message: recognitionResult.message
      });
    } catch (error) {
      setMultiFaceResult({
        success: false,
        faces: [],
        message: error.response?.data?.message || 'Recognition failed. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background text-on-surface font-body-md overflow-hidden relative selection:bg-primary/30 selection:text-primary">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-tertiary-container/5 rounded-full blur-[150px] pointer-events-none z-0"></div>
      
      {/* Grid overlay */}
      <div className="absolute inset-0 opacity-[0.02] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0"></div>

      {/* Left Sidebar */}
      <aside className="w-[80px] hover:w-[240px] border-r border-outline-variant/40 bg-surface-container/50 backdrop-blur-xl flex flex-col justify-between py-md transition-[width] duration-300 ease-in-out z-20 group overflow-hidden shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col gap-xl w-[240px]">
          <div className="flex items-center h-12 px-5 gap-sm cursor-pointer group/logo relative">
            <div className="w-10 h-10 rounded-lg bg-surface-container-highest border border-outline-variant flex items-center justify-center shrink-0 shadow-[inset_0_0_15px_rgba(76,215,246,0.15)] group-hover/logo:border-primary/50 transition-colors">
              <span className="material-symbols-outlined text-primary text-xl" style={{fontVariationSettings: "'FILL' 1"}}>fingerprint</span>
            </div>
            <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
              <span className="font-h3 text-[16px] font-bold tracking-wider">SMARTVISION</span>
              <span className="font-data-mono text-[10px] text-primary tracking-[0.2em]">OPERATIONS SOC</span>
            </div>
          </div>

          <nav className="flex flex-col gap-xs px-3">
            <button 
              onClick={() => setView('webcam')}
              className={`flex items-center h-12 px-3 gap-md rounded-lg group/nav transition-colors relative overflow-hidden ${view === 'webcam' ? 'bg-primary/10 border border-primary/30 text-primary-fixed-dim' : 'border border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'}`}
            >
              <span className="material-symbols-outlined shrink-0 text-xl group-hover/nav:scale-110 transition-transform">center_focus_strong</span>
              <span className="font-label-caps text-sm tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Biometric Scanner</span>
            </button>

            <button 
              onClick={() => setView('realtime')}
              className={`flex items-center h-12 px-3 gap-md rounded-lg group/nav transition-colors relative overflow-hidden ${view === 'realtime' ? 'bg-primary/10 border border-primary/30 text-primary-fixed-dim' : 'border border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'}`}
            >
              <span className="material-symbols-outlined shrink-0 text-xl group-hover/nav:scale-110 transition-transform">emergency_recording</span>
              <span className="font-label-caps text-sm tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Live Surveillance</span>
            </button>

            <button 
              onClick={() => setView('upload')}
              className={`flex items-center h-12 px-3 gap-md rounded-lg group/nav transition-colors relative overflow-hidden ${view === 'upload' ? 'bg-primary/10 border border-primary/30 text-primary-fixed-dim' : 'border border-transparent text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'}`}
            >
              <span className="material-symbols-outlined shrink-0 text-xl group-hover/nav:scale-110 transition-transform">file_upload</span>
              <span className="font-label-caps text-sm tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Batch Analysis</span>
            </button>
            
            <div className="h-px w-full bg-outline-variant/30 my-sm"></div>
            
            <button 
              onClick={() => navigate('/Register')}
              className="flex items-center h-12 px-3 gap-md rounded-lg border border-transparent text-on-surface-variant hover:text-tertiary hover:bg-surface-container-high group/nav transition-colors relative overflow-hidden"
            >
              <span className="material-symbols-outlined shrink-0 text-xl group-hover/nav:scale-110 transition-transform">person_add</span>
              <span className="font-label-caps text-sm tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Enroll Subject</span>
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-xs px-3 w-[240px]">
          <div className="flex items-center h-16 px-3 gap-md bg-surface-container-lowest border border-outline-variant/50 rounded-lg overflow-hidden relative group/user cursor-pointer">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover/user:animate-[shimmer_1.5s_infinite]"></div>
            <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0 relative">
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-tertiary rounded-full border-2 border-surface-container-lowest"></div>
              <span className="font-data-mono text-xs text-primary-fixed">OP</span>
            </div>
            <div className="flex flex-col opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="font-label-caps text-xs text-on-surface">{user?.username}</span>
              <span className="font-data-mono text-[10px] text-tertiary tracking-widest">{user?.role}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col h-full relative z-10">
        
        {/* Header */}
        <header className="h-[72px] shrink-0 border-b border-outline-variant/40 flex items-center justify-between px-lg bg-surface-container/30 backdrop-blur-md">
          <div className="flex items-center gap-md">
             <div className="flex flex-col">
                <h2 className="font-label-caps tracking-widest text-on-surface text-sm">
                  {view === 'webcam' && 'PRIMARY SENSOR ARRAY'}
                  {view === 'realtime' && 'LIVE SURVEILLANCE FEED'}
                  {view === 'upload' && 'BATCH DATA ANALYSIS'}
                </h2>
                <div className="flex items-center gap-xs">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  <span className="font-data-mono text-xs text-primary-fixed tracking-widest">SECURE LINK ESTABLISHED</span>
                </div>
             </div>
          </div>
          
          <div className="flex items-center gap-sm">
            {user?.role === 'admin' && (
              <button onClick={() => navigate('/admin')} className="flex items-center gap-xs px-sm py-xs border border-tertiary/30 rounded text-tertiary hover:bg-tertiary/10 transition-colors font-label-caps text-xs tracking-wider">
                <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
                ADMIN PANEL
              </button>
            )}
            <button onClick={handleLogout} className="flex items-center gap-xs px-sm py-xs border border-error/30 rounded text-error hover:bg-error/10 transition-colors font-label-caps text-xs tracking-wider">
              <span className="material-symbols-outlined text-sm">logout</span>
              DISCONNECT
            </button>
          </div>
        </header>

        {/* Dynamic Workspace Content */}
        <div className="flex-1 overflow-hidden flex flex-col xl:flex-row">
          
          {/* Main Sensor View */}
          <section className="flex-1 p-md xl:p-lg relative overflow-hidden flex flex-col justify-center items-center">
            {/* View Port border styling */}
            <div className="absolute inset-md xl:inset-lg border border-outline-variant/30 rounded-2xl pointer-events-none z-0">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary/50 rounded-tl-2xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-primary/50 rounded-tr-2xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-primary/50 rounded-bl-2xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary/50 rounded-br-2xl"></div>
            </div>
            
            <div className="relative z-10 w-full max-w-4xl max-h-full flex items-center justify-center">
              {view === 'webcam' && <WebcamCapture onCapture={handleCapture} isActive={true} />}
              {view === 'realtime' && <RealTimeWebcam />}
              {view === 'upload' && <UploadImage onUpload={handleUpload} preview={uploadedImage} />}
            </div>
          </section>

          {/* Telemetry / Result Panel */}
          <aside className="w-full xl:w-[420px] shrink-0 border-t xl:border-t-0 xl:border-l border-outline-variant/40 bg-surface-container-low/50 backdrop-blur-xl p-md flex flex-col gap-md overflow-y-auto">
            <div className="flex items-center justify-between pb-sm border-b border-outline-variant/50">
              <h3 className="font-label-caps tracking-widest text-outline">TELEMETRY & RESULTS</h3>
              <span className="material-symbols-outlined text-outline text-sm">query_stats</span>
            </div>

            {view === 'upload' && uploadedImage ? (
              <MultiFaceResult imageSrc={uploadedImage} faces={multiFaceResult?.faces} isLoading={isLoading} />
            ) : view !== 'upload' ? (
              <ResultDisplay result={result} isLoading={isLoading} />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center opacity-30">
                <span className="material-symbols-outlined text-4xl mb-2">blur_on</span>
                <span className="font-data-mono tracking-widest text-sm">AWAITING INPUT...</span>
              </div>
            )}
          </aside>
          
        </div>
      </main>
    </div>
  );
}
