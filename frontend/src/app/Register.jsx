import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import UploadImage from '../components/UploadImage';
import { registerFace } from '../lib/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleImageUpload = (file) => {
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setResult({ success: false, message: 'Please enter your name' });
      return;
    }

    if (!image) {
      setResult({ success: false, message: 'Please upload an image' });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const response = await registerFace(image, name.trim());
      setResult({ success: true, message: response.message || 'Registration successful!' });
      setName('');
      setImage(null);
      setPreview(null);
    } catch (error) {
      setResult({
        success: false,
        message: error.response?.data?.message || 'Registration failed. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex items-center justify-center p-md lg:p-margin antialiased">
      <main className="w-full max-w-6xl rounded-xl bg-surface-container-low/80 backdrop-blur-xl border border-outline-variant shadow-[0_16px_40px_rgba(0,0,0,0.6)] overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-white/5 via-white/20 to-white/5 pointer-events-none"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[720px]">
          
          <section className="p-lg lg:p-xl flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-outline-variant/60">
            <div>
              <div className="mb-xl">
                <div className="flex items-center gap-sm mb-sm text-primary">
                  <span className="material-symbols-outlined text-lg">shield_person</span>
                  <span className="font-label-caps text-label-caps tracking-widest text-primary-fixed">SMARTVISION ENROLLMENT</span>
                </div>
                <h1 className="font-h2 text-h2 text-on-background mb-xs">Register Personnel</h1>
                <p className="font-body-md text-body-md text-on-surface-variant">Initialize new operative profile and acquire primary biometric signature.</p>
              </div>

              {result && (
                <div className={`p-4 mb-4 rounded border text-sm ${result.success ? 'bg-tertiary/10 border-tertiary/30 text-tertiary' : 'bg-error/10 border-error/30 text-error'}`}>
                  {result.message}
                </div>
              )}

              <form id="enroll-form" onSubmit={handleSubmit} className="space-y-lg">
                <div>
                  <label htmlFor="personnel-name" className="block font-label-caps text-label-caps text-on-surface-variant mb-xs">Personnel Full Name</label>
                  <div className="relative group">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">badge</span>
                    <input 
                      id="personnel-name" 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. DOE, JANE A." 
                      className="w-full bg-surface-dim border border-outline-variant rounded-lg py-3 pl-10 pr-4 font-data-mono text-data-mono text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-outline/50 shadow-inner" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant mb-xs">Initial Biometric Source</label>
                  <UploadImage onUpload={handleImageUpload} preview={preview} />
                </div>
              </form>
            </div>

            <div className="flex items-center gap-md pt-lg mt-lg border-t border-outline-variant/40">
              <button onClick={() => navigate('/')} type="button" className="px-6 py-3 rounded-lg font-data-mono text-data-mono text-on-surface-variant border border-outline-variant bg-surface hover:bg-surface-container hover:text-on-surface transition-colors duration-200 w-1/3 text-center">
                Abort
              </button>
              <button type="submit" form="enroll-form" disabled={isLoading} className="flex-1 px-6 py-3 rounded-lg font-data-mono text-data-mono font-bold bg-gradient-to-r from-primary to-inverse-primary text-on-primary-fixed hover:shadow-[0_0_20px_rgba(76,215,246,0.3)] transition-all duration-300 flex items-center justify-center gap-sm relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="material-symbols-outlined text-sm">center_focus_strong</span>
                {isLoading ? 'Processing...' : 'Initiate Scan Sequence'}
              </button>
            </div>
          </section>

          <section className="relative bg-surface-container-lowest p-lg lg:p-xl flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none"></div>

            <div className="relative w-full max-w-md aspect-[3/4] border border-outline-variant rounded-xl overflow-hidden bg-surface-dim shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <div className="absolute top-0 w-full h-8 bg-surface-container/80 backdrop-blur-sm border-b border-outline-variant z-30 flex items-center justify-between px-3">
                <div className="flex items-center gap-xs">
                  <div className="w-2 h-2 rounded-full bg-outline animate-pulse"></div>
                  <span className="font-data-mono text-label-caps text-outline">SENSOR: {preview ? 'ACTIVE' : 'STNDBY'}</span>
                </div>
                <span className="font-data-mono text-label-caps text-outline-variant">PORT_80A</span>
              </div>

              {preview ? (
                <img src={preview} alt="Preview" className="absolute inset-0 w-full h-full object-cover z-10" />
              ) : (
                <>
                  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBCkpbQ1Tbdkq51GpNNnm8ERt0PMqbXNgEPZWe-lXruG-4uKAfVAXZEUQbemRABpbDEI8I4xOljg5YnFYLODUhCN5Xnme3oY59FlT8Nw_lhW94MIIhaMA97YAwwoMCUsD92LA60lbBUHp_F9P08htuYIWzScBm3swBafDd11h9qkRHKchoIKLWUBdNRgByZS0HmvyVVFucozkFbklqpa727VONhzQ3Z4IgBnJbepKbNKhC8enwcYTFRpX9E5eebxPY-mvXBvZ_8MA3_" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-luminosity z-10" />
                  <div className="absolute inset-0 bg-primary/5 mix-blend-color z-10"></div>
                </>
              )}

              <div className="absolute inset-0 p-4 z-20 pointer-events-none">
                <div className="w-full h-full border border-primary/20 relative">
                  <div className="absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-primary"></div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-primary"></div>
                  <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-primary"></div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-primary"></div>
                </div>
              </div>

              {!preview && (
                <div className="absolute inset-0 z-20 pointer-events-none opacity-50">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-tertiary/40 rounded-full flex items-center justify-center">
                    <div className="w-1 h-1 bg-tertiary rounded-full"></div>
                  </div>
                  <div className="absolute top-[40%] left-[35%] w-8 h-4 border border-primary/50"></div>
                  <div className="absolute top-[40%] right-[35%] w-8 h-4 border border-primary/50"></div>
                </div>
              )}

              <div className="absolute top-[60%] w-full h-[1px] bg-primary/50 shadow-[0_0_8px_#4cd7f6] z-20"></div>

              <div className="absolute bottom-0 w-full p-4 bg-gradient-to-t from-surface-container-highest to-transparent z-30 pt-12">
                <div className="bg-surface-container/60 backdrop-blur-md border border-outline-variant rounded-lg p-sm flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="font-label-caps text-label-caps text-outline mb-[2px]">INPUT STATUS</span>
                    <span className="font-data-mono text-data-mono text-on-surface">{preview ? 'SIGNAL LOCKED' : 'NO SIGNAL'}</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="font-label-caps text-label-caps text-outline mb-[2px]">SYS READY</span>
                    <span className="material-symbols-outlined text-outline">horizontal_rule</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
