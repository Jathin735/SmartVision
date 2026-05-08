export default function ResultDisplay({ result, isLoading }) {
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-xl">
        <div className="relative w-16 h-16 mb-md">
          <div className="absolute inset-0 border-2 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="material-symbols-outlined absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary text-xl">radar</span>
        </div>
        <span className="font-data-mono text-primary tracking-widest text-sm animate-pulse">ANALYZING BIOMETRICS...</span>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const isSuccess = result.success && result.name !== 'Unknown';
  const confidencePercent = result.confidence ? Math.round(result.confidence * 100) : 0;

  return (
    <div className={`p-md rounded-xl border ${isSuccess ? 'bg-tertiary/5 border-tertiary/20' : 'bg-error/5 border-error/20'}`}>
      {isSuccess ? (
        <div className="flex flex-col gap-md">
          <div className="flex items-center gap-md pb-md border-b border-tertiary/20">
            <div className="w-12 h-12 rounded bg-tertiary/10 border border-tertiary/50 flex items-center justify-center relative overflow-hidden">
               <div className="absolute inset-0 bg-tertiary/20 animate-pulse"></div>
               <span className="material-symbols-outlined text-tertiary text-2xl relative z-10">verified_user</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-outline tracking-widest text-xs mb-1">IDENTITY VERIFIED</span>
              <span className="font-h3 text-tertiary uppercase tracking-wider">{result.name}</span>
            </div>
          </div>
          
          {result.confidence && (
            <div className="flex flex-col gap-sm pt-xs">
              <div className="flex items-center justify-between">
                <span className="font-label-caps tracking-widest text-outline">MATCH PROBABILITY</span>
                <span className="font-data-mono text-tertiary">{confidencePercent}%</span>
              </div>
              <div className="w-full h-1 bg-surface-container-highest overflow-hidden rounded">
                <div 
                  className="h-full bg-tertiary shadow-[0_0_8px_#4edea3] transition-all duration-1000"
                  style={{ width: `${confidencePercent}%` }}
                ></div>
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-sm mt-sm">
             <div className="p-xs bg-surface-container border border-outline-variant/30 rounded flex flex-col">
                <span className="font-label-caps text-[10px] text-outline mb-1">CLEARANCE</span>
                <span className="font-data-mono text-xs text-on-surface">LEVEL 4</span>
             </div>
             <div className="p-xs bg-surface-container border border-outline-variant/30 rounded flex flex-col">
                <span className="font-label-caps text-[10px] text-outline mb-1">STATUS</span>
                <span className="font-data-mono text-xs text-tertiary">ACTIVE</span>
             </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-md">
          <div className="flex items-center gap-md pb-md border-b border-error/20">
            <div className="w-12 h-12 rounded bg-error/10 border border-error/50 flex items-center justify-center relative overflow-hidden">
               <div className="absolute inset-0 bg-error/20 animate-pulse"></div>
               <span className="material-symbols-outlined text-error text-2xl relative z-10">warning</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-error tracking-widest text-xs mb-1">ACCESS DENIED</span>
              <span className="font-h3 text-error uppercase tracking-wider">UNKNOWN ENTITY</span>
            </div>
          </div>
          
          <div className="p-sm bg-error/10 border border-error/20 rounded">
            <span className="font-data-mono text-xs text-error">{result.message || "Biometric signature not found in secure databanks."}</span>
          </div>
        </div>
      )}
    </div>
  );
}
