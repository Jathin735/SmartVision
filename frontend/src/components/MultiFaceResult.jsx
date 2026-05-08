import { useRef, useEffect } from 'react';

export default function MultiFaceResult({ imageSrc, faces, isLoading }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    if (!imageSrc || !faces || !canvasRef.current || !imgRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      faces.forEach((face, idx) => {
        if (!face.box) return;

        const [x1, y1, x2, y2] = face.box;
        const scaleX = img.width / img.naturalWidth;
        const scaleY = img.height / img.naturalHeight;

        const sx1 = x1 * scaleX;
        const sy1 = y1 * scaleY;
        const sx2 = x2 * scaleX;
        const sy2 = y2 * scaleY;

        // Draw bounding box
        ctx.strokeStyle = face.name ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 3;
        ctx.strokeRect(sx1, sy1, sx2 - sx1, sy2 - sy1);

        // Draw label background
        const label = face.name
          ? `${face.name} (${(face.confidence * 100).toFixed(1)}%)`
          : `Unknown (${(face.confidence * 100).toFixed(1)}%)`;

        ctx.font = 'bold 16px Arial';
        const textWidth = ctx.measureText(label).width;
        ctx.fillStyle = face.name ? '#22c55e' : '#ef4444';
        ctx.fillRect(sx1, sy1 - 25, textWidth + 10, 25);

        // Draw label text
        ctx.fillStyle = '#ffffff';
        ctx.fillText(label, sx1 + 5, sy1 - 7);

        // Draw index number
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(`#${idx + 1}`, sx2 - 20, sy2 + 15);
      });
    };

    img.src = imageSrc;
  }, [imageSrc, faces]);

  if (isLoading) {
    return (
      <div className="result-card result-unknown w-full max-w-2xl mx-auto">
        <div className="flex flex-col items-center justify-center gap-4 py-8">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-cyan-500/20 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <span className="text-cyan-400 font-medium tracking-widest uppercase text-sm animate-pulse">Running Batch Analysis...</span>
        </div>
      </div>
    );
  }

  if (!imageSrc) return null;

  return (
    <div className="flex flex-col gap-md">
      <div className="relative rounded bg-surface-container border border-outline-variant overflow-hidden">
        <img
          ref={imgRef}
          src={imageSrc}
          alt="Uploaded"
          className="w-full h-auto block"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full"
          style={{ pointerEvents: 'none' }}
        />
        <div className="absolute top-2 left-2 flex items-center gap-xs px-2 py-1 bg-surface-container/80 backdrop-blur border border-outline-variant/50 rounded">
           <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
           <span className="font-data-mono text-[10px] text-outline">SOURCE ANALYSIS</span>
        </div>
      </div>

      {faces && faces.length > 0 && (
        <div className="flex flex-col gap-sm">
          <div className="flex justify-between items-center pb-xs border-b border-outline-variant/50">
            <h3 className="font-label-caps tracking-widest text-outline">DETECTIONS</h3>
            <span className="font-data-mono text-primary text-xs">{faces.length} TARGETS</span>
          </div>
          
          <div className="flex flex-col gap-sm">
            {faces.map((face, idx) => {
              const isUnknown = !face.name || face.name === 'Unknown';
              return (
                <div key={idx} className={`p-sm border rounded flex flex-col gap-xs ${isUnknown ? 'bg-error/5 border-error/20' : 'bg-tertiary/5 border-tertiary/20'}`}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-sm">
                      <div className={`w-6 h-6 rounded flex items-center justify-center font-data-mono text-xs ${isUnknown ? 'bg-error/10 text-error' : 'bg-tertiary/10 text-tertiary'}`}>
                        {idx + 1}
                      </div>
                      <span className={`font-label-caps text-xs tracking-wider ${isUnknown ? 'text-error' : 'text-tertiary'}`}>
                        {isUnknown ? 'UNKNOWN ENTITY' : face.name.toUpperCase()}
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-sm opacity-70">
                      {isUnknown ? 'warning' : 'verified'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between mt-1">
                    <span className="font-data-mono text-[10px] text-outline">CONFIDENCE</span>
                    <span className={`font-data-mono text-[10px] ${isUnknown ? 'text-error' : 'text-tertiary'}`}>
                      {(face.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-1 bg-surface-container overflow-hidden rounded-full">
                    <div 
                      className={`h-full transition-all duration-1000 ${isUnknown ? 'bg-error shadow-[0_0_8px_#ffb4ab]' : 'bg-tertiary shadow-[0_0_8px_#4edea3]'}`}
                      style={{ width: `${(face.confidence * 100).toFixed(1)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {faces && faces.length === 0 && (
        <div className="p-md text-center border border-error/20 bg-error/5 rounded flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-error text-2xl">person_off</span>
          <span className="font-data-mono text-error text-xs tracking-widest">NO BIOMETRIC SIGNATURES</span>
        </div>
      )}
    </div>
  );
}