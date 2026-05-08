import { useRef, useCallback } from 'react';
import Webcam from 'react-webcam';

export default function WebcamCapture({ onCapture, isActive }) {
  const webcamRef = useRef(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      onCapture(imageSrc);
    }
  }, [onCapture]);

  if (!isActive) {
    return (
      <div className="w-full max-w-4xl aspect-video bg-surface-container-low flex items-center justify-center rounded-2xl border border-outline-variant/30">
        <p className="font-data-mono text-outline tracking-widest text-sm">SENSOR ARRAY OFFLINE</p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-4xl flex flex-col items-center">
      <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-outline-variant/50 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <Webcam
          ref={webcamRef}
          audio={false}
          screenshotFormat="image/jpeg"
          videoConstraints={{
            width: 1280,
            height: 720,
            facingMode: 'user'
          }}
          className="w-full h-full object-cover"
        />
        
        {/* Scanner Overlay UI */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.1] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

          {/* Targeting Brackets */}
          <div className="absolute top-[20%] left-[20%] w-[60%] h-[60%] border border-primary/20">
            <div className="absolute -top-1 -left-1 w-8 h-8 border-t-2 border-l-2 border-primary"></div>
            <div className="absolute -top-1 -right-1 w-8 h-8 border-t-2 border-r-2 border-primary"></div>
            <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-2 border-l-2 border-primary"></div>
            <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-2 border-r-2 border-primary"></div>
            
            {/* Center dot */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-primary rounded-full shadow-[0_0_10px_#4cd7f6]"></div>
          </div>
          
          {/* Status Indicators */}
          <div className="absolute top-6 right-6 flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-error rounded-full animate-pulse shadow-[0_0_8px_rgba(255,180,171,0.8)]"></div>
              <span className="font-data-mono text-error text-[10px] tracking-widest uppercase">REC</span>
            </div>
            <span className="font-data-mono text-primary text-[10px] tracking-widest uppercase">1080p 60fps</span>
          </div>

          <div className="absolute bottom-6 left-6 flex flex-col gap-1">
            <span className="font-data-mono text-primary text-[10px] tracking-widest">SENSOR: ALPHA-1</span>
            <span className="font-data-mono text-outline text-[10px] tracking-widest">AWAITING CAPTURE</span>
          </div>
        </div>
      </div>
      
      <div className="mt-lg">
        <button 
          onClick={capture} 
          className="px-xl py-md bg-primary/10 border border-primary/50 text-primary-fixed font-data-mono text-sm tracking-widest rounded shadow-[0_0_20px_rgba(76,215,246,0.2)] hover:bg-primary/20 hover:shadow-[0_0_30px_rgba(76,215,246,0.4)] transition-all duration-300 flex items-center gap-sm group"
        >
          <span className="material-symbols-outlined text-[18px] group-hover:scale-110 transition-transform">camera</span>
          INITIATE SCAN
        </button>
      </div>
    </div>
  );
}
