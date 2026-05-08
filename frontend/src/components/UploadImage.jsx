import { useRef } from 'react';

export default function UploadImage({ onUpload, preview }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      <div
        onClick={() => fileInputRef.current?.click()}
        className="relative group border border-dashed border-outline hover:border-primary bg-surface-container/30 rounded-xl p-lg flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[220px]"
      >
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-transparent group-hover:border-primary transition-colors rounded-tl-lg"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-transparent group-hover:border-primary transition-colors rounded-tr-lg"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-transparent group-hover:border-primary transition-colors rounded-bl-lg"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-transparent group-hover:border-primary transition-colors rounded-br-lg"></div>
        
        <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-md group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(6,182,212,0.3)] group-hover:bg-primary/10 transition-all duration-300">
          <span className="material-symbols-outlined text-3xl text-outline group-hover:text-primary transition-colors">cloud_upload</span>
        </div>
        
        <h3 className="font-body-lg text-body-lg text-on-surface font-semibold mb-xs group-hover:text-primary-fixed-dim transition-colors">
          {preview ? "Image Selected" : "Drag & Drop Encrypted File"}
        </h3>
        <p className="font-body-sm text-body-sm text-outline mb-md">
          {preview ? "Click to change" : "or click to browse local databanks"}
        </p>
        
        <div className="flex items-center gap-xs px-3 py-1 bg-surface-container rounded-DEFAULT border border-outline-variant/50">
          <span className="material-symbols-outlined text-xs text-tertiary">lock</span>
          <span className="font-data-mono text-label-caps text-tertiary">Requires High-Res Frontal</span>
        </div>
      </div>
    </div>
  );
}
