import { useRef, useState, useCallback, useEffect } from 'react';
import Webcam from 'react-webcam';
import { detectFaces } from '../lib/api';

export default function RealTimeWebcam() {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [faces, setFaces] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const animationRef = useRef(null);

  const processFrame = useCallback(async () => {
    if (!webcamRef.current || isProcessing) return;

    const video = webcamRef.current.video;
    if (!video || video.readyState !== 4) {
      animationRef.current = requestAnimationFrame(processFrame);
      return;
    }

    setIsProcessing(true);

    try {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        const response = await fetch(imageSrc);
        const blob = await response.blob();
        const file = new File([blob], 'frame.jpg', { type: 'image/jpeg' });

        const result = await detectFaces(file);
        if (result.success) {
          setFaces(result.faces || []);
        }
      }
    } catch (error) {
      console.error('Frame processing error:', error);
    }

    setIsProcessing(false);
    animationRef.current = requestAnimationFrame(processFrame);
  }, [isProcessing]);

  useEffect(() => {
    if (isActive) {
      animationRef.current = requestAnimationFrame(processFrame);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      setFaces([]);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, processFrame]);

  useEffect(() => {
    if (!isActive || !webcamRef.current || !canvasRef.current) return;

    const video = webcamRef.current.video;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    faces.forEach((face) => {
      const [x1, y1, x2, y2] = face.box;

      ctx.strokeStyle = face.name ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

      ctx.fillStyle = face.name ? '#22c55e' : '#ef4444';
      const label = face.name
        ? `${face.name} (${(face.confidence * 100).toFixed(1)}%)`
        : `Unknown (${(face.confidence * 100).toFixed(1)}%)`;

      ctx.font = 'bold 16px Arial';
      const textWidth = ctx.measureText(label).width;
      ctx.fillRect(x1, y1 - 25, textWidth + 10, 25);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x1 + 5, y1 - 7);
    });
  }, [faces, isActive]);

  return (
    <div className="relative w-full max-w-4xl flex flex-col items-center gap-lg">
      <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-outline-variant/50 shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-surface-container-low flex items-center justify-center">
        {isActive ? (
          <>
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
            <canvas
              ref={canvasRef}
              className="absolute top-0 left-0 w-full h-full pointer-events-none"
            />
            
            {/* Scanner Overlay UI */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Grid overlay */}
              <div className="absolute inset-0 opacity-[0.1] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

              {/* Status Indicators */}
              <div className="absolute top-6 right-6 flex flex-col items-end gap-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_8px_#4cd7f6]"></div>
                  <span className="font-data-mono text-primary text-[10px] tracking-widest uppercase">LIVE FEED</span>
                </div>
                <span className="font-data-mono text-primary text-[10px] tracking-widest uppercase">1080p 60fps</span>
              </div>

              <div className="absolute bottom-6 left-6 flex flex-col gap-1">
                <span className="font-data-mono text-primary text-[10px] tracking-widest">SENSOR: OMEGA-2</span>
                <span className="font-data-mono text-outline text-[10px] tracking-widest">SURVEILLANCE MODE</span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 opacity-50">
             <span className="material-symbols-outlined text-4xl text-outline">videocam_off</span>
             <span className="font-data-mono text-sm tracking-widest text-outline">STREAM TERMINATED</span>
          </div>
        )}
      </div>
      
      <div className="flex flex-col items-center w-full max-w-md">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`w-full px-xl py-md font-data-mono text-sm tracking-widest rounded shadow-[0_0_20px_rgba(76,215,246,0.2)] transition-all duration-300 flex justify-center items-center gap-sm group ${isActive ? 'bg-error/10 border border-error/50 text-error hover:bg-error/20 hover:shadow-[0_0_30px_rgba(255,180,171,0.4)]' : 'bg-primary/10 border border-primary/50 text-primary-fixed hover:bg-primary/20 hover:shadow-[0_0_30px_rgba(76,215,246,0.4)]'}`}
        >
          <span className="material-symbols-outlined text-[18px] group-hover:scale-110 transition-transform">
            {isActive ? 'stop_circle' : 'play_circle'}
          </span>
          {isActive ? 'TERMINATE STREAM' : 'INITIALIZE STREAM'}
        </button>
      </div>

      {faces.length > 0 && (
        <div className="w-full max-w-md flex flex-col gap-sm">
          <div className="flex justify-between items-center pb-xs border-b border-outline-variant/50">
            <h3 className="font-label-caps tracking-widest text-outline">ACTIVE TRACKING</h3>
            <span className="font-data-mono text-primary text-xs flex items-center gap-xs">
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-ping"></span>
              {faces.length} TARGETS LOCKED
            </span>
          </div>
          <div className="flex flex-col gap-sm">
            {faces.map((face, idx) => {
              const isUnknown = !face.name || face.name === 'Unknown';
              return (
                <div key={idx} className={`p-sm border rounded flex items-center justify-between ${isUnknown ? 'bg-error/5 border-error/20' : 'bg-tertiary/5 border-tertiary/20'}`}>
                  <div className="flex items-center gap-sm">
                    <div className={`w-6 h-6 rounded flex items-center justify-center font-data-mono text-xs ${isUnknown ? 'bg-error/10 text-error' : 'bg-tertiary/10 text-tertiary'}`}>
                      {idx + 1}
                    </div>
                    <span className={`font-label-caps text-xs tracking-wider ${isUnknown ? 'text-error' : 'text-tertiary'}`}>
                      {isUnknown ? 'UNKNOWN ENTITY' : face.name.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`font-data-mono text-[10px] ${isUnknown ? 'text-error' : 'text-tertiary'}`}>
                      {(face.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}