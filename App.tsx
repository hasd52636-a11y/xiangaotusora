import React, { useState, useRef, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Image as ImageIcon, Layers, ArrowLeft, ChevronRight, RefreshCw, Download, Sparkles, Cpu, Aperture, Activity, Maximize2, AlertTriangle, Trash2, User, Upload } from 'lucide-react';
import html2canvas from 'html2canvas';

import { AppStep, AppState, ScriptItem, GeneratedImage, ReferenceType } from './types';
import { TEXTS, INITIAL_STATE } from './constants';
import { optimizePrompt, generateScript, generateLineArt } from './services/geminiService';

import { Button } from './components/ui/Button';
import { GlassCard } from './components/ui/GlassCard';

// --- CUSTOM 3D LOGO COMPONENT ---
const SoraLogo = () => (
  <div className="relative w-16 h-16 flex items-center justify-center group perspective-[600px] select-none pointer-events-none md:pointer-events-auto">
     <div className="absolute inset-0 bg-cyan-500/10 blur-2xl rounded-full group-hover:bg-cyan-400/30 transition-all duration-500"></div>
     <div className="relative w-full h-full preserve-3d animate-[rotate-3d_10s_linear_infinite]">
        <div className="absolute inset-0 border-2 border-cyan-500/30 rounded-lg transform rotate-45"></div>
        <div className="absolute inset-3 border-2 border-white/50 bg-black/50 backdrop-blur-sm transform rotate-12 group-hover:rotate-90 transition-transform duration-[2s] ease-in-out shadow-[0_0_15px_rgba(0,243,255,0.5)] flex items-center justify-center">
            <div className="w-4 h-4 bg-cyan-400 shadow-[0_0_10px_#00f3ff]"></div>
        </div>
     </div>
  </div>
);

// --- STEP 1: CREATIVE INPUT ---
const Step1Input = ({ data, setData, onNext, t }: any) => {
  const [optimizing, setOptimizing] = useState(false);

  const handleOptimize = async () => {
    if (!data.prompt) return toast.error(t.promptPlaceholder);
    setOptimizing(true);
    try {
      const optimized = await optimizePrompt(data.prompt, data.elements);
      setData({ ...data, prompt: optimized, optimize: true });
      toast.success("NARRATIVE OPTIMIZED");
    } catch (e) {
      toast.error("OPTIMIZATION FAILED");
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <div className="space-y-8 animate-float">
       <GlassCard title={t.step1Title}>
          <div className="space-y-6">
            <div className="relative group">
              <textarea
                value={data.prompt}
                onChange={(e) => setData({...data, prompt: e.target.value})}
                placeholder={t.promptPlaceholder}
                className="w-full h-48 bg-black/40 border border-cyan-900/50 text-cyan-100 p-6 rounded-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50 transition-all resize-none font-mono text-lg leading-relaxed clip-path-polygon"
              />
              <div className="absolute top-0 right-0 p-2 pointer-events-none opacity-50">
                 <Activity className="w-4 h-4 text-cyan-500 animate-pulse" />
              </div>
            </div>
            
            <div className="flex gap-4">
               <input 
                 type="text"
                 value={data.elements}
                 onChange={(e) => setData({...data, elements: e.target.value})}
                 placeholder={t.elementsPlaceholder}
                 className="flex-1 bg-black/40 border border-white/10 text-white p-4 font-mono text-sm focus:border-cyan-500 transition-colors"
               />
               <Button onClick={handleOptimize} loading={optimizing} variant="secondary">
                  <Sparkles className="w-4 h-4" /> {t.optimize}
               </Button>
            </div>
          </div>
       </GlassCard>
       
       <div className="flex justify-end">
          <Button onClick={onNext} disabled={!data.prompt} variant="primary">
            {t.next} <ChevronRight />
          </Button>
       </div>
    </div>
  );
};

// --- STEP 2: CONFIG ---
const Step2Config = ({ config, setConfig, onNext, onBack, t }: any) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newRef = {
          id: Date.now().toString(),
          base64: reader.result as string,
          type: ReferenceType.STYLE,
          name: file.name
        };
        setConfig({ ...config, references: [...config.references, newRef] });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
       <GlassCard title={t.step2Title}>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Sliders */}
            <div className="space-y-8">
               <div className="space-y-4">
                  <label className="flex justify-between text-cyan-400 font-bold tracking-widest">
                     {t.shotCount} <span className="font-mono text-white">{config.shotCount}</span>
                  </label>
                  <input 
                    type="range" min="2" max="12" 
                    value={config.shotCount}
                    onChange={(e) => setConfig({...config, shotCount: Number(e.target.value)})}
                    className="w-full h-2 bg-slate-800 rounded-none appearance-none cursor-pointer accent-cyan-500"
                  />
               </div>
               <div className="space-y-4">
                  <label className="flex justify-between text-cyan-400 font-bold tracking-widest">
                     {t.duration} <span className="font-mono text-white">{config.duration}s</span>
                  </label>
                  <input 
                    type="range" min="5" max="30" 
                    value={config.duration}
                    onChange={(e) => setConfig({...config, duration: Number(e.target.value)})}
                    className="w-full h-2 bg-slate-800 rounded-none appearance-none cursor-pointer accent-cyan-500"
                  />
               </div>
            </div>

            {/* Reference Upload */}
            <div className="space-y-4">
               <div className="flex justify-between items-center mb-2">
                  <span className="text-cyan-400 font-bold tracking-widest">{t.uploadRef}</span>
                  <Button variant="ghost" onClick={() => fileInputRef.current?.click()} className="!py-2 !px-4 text-xs">
                     <Layers className="w-4 h-4" /> UPLOAD
                  </Button>
                  <input ref={fileInputRef} type="file" hidden accept="image/*" onChange={handleFileUpload} />
               </div>
               
               <div className="grid grid-cols-3 gap-2 min-h-[100px] border border-dashed border-white/10 p-2">
                  {config.references.map((ref: any) => (
                    <div key={ref.id} className="relative group aspect-square bg-slate-900 overflow-hidden border border-white/5">
                       <img src={ref.base64} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                       <button 
                         onClick={() => setConfig({...config, references: config.references.filter((r:any) => r.id !== ref.id)})}
                         className="absolute top-1 right-1 bg-red-500/80 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                       >
                         <Trash2 className="w-3 h-3" />
                       </button>
                    </div>
                  ))}
                  {config.references.length === 0 && (
                    <div className="col-span-3 flex items-center justify-center text-slate-600 text-xs font-mono">
                       NO DATA LOADED
                    </div>
                  )}
               </div>
            </div>
         </div>
       </GlassCard>

       <div className="flex justify-between">
          <Button onClick={onBack} variant="ghost"><ArrowLeft /> {t.back}</Button>
          <Button onClick={onNext} variant="primary">{t.next} <ChevronRight /></Button>
       </div>
    </div>
  );
};

// --- STEP 3: SCRIPT ---
const Step3Script = ({ script, setScript, onNext, onBack, t, generating }: any) => {
  if (generating) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center gap-6">
         <div className="relative w-24 h-24">
            <div className="absolute inset-0 border-t-4 border-cyan-500 rounded-full animate-spin"></div>
            <div className="absolute inset-4 border-b-4 border-blue-500 rounded-full animate-spin reverse"></div>
         </div>
         <h2 className="text-2xl font-mono text-cyan-400 animate-pulse tracking-widest">{t.loading}</h2>
         <div className="font-mono text-slate-500 text-sm">GENERATING TACTICAL BREAKDOWN...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
         <h2 className="text-xl font-bold text-cyan-400 tech-font">{t.step3Title}</h2>
         <div className="text-xs font-mono text-slate-500">
            {script.length} SEQUENCES IDENTIFIED
         </div>
      </div>

      <div className="grid gap-4 max-h-[60vh] overflow-y-auto pr-2">
        {script.map((item: ScriptItem, idx: number) => (
          <div key={item.id} className="bg-slate-900/50 border border-white/10 p-4 hover:border-cyan-500/50 transition-colors group relative">
             <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <div className="flex gap-4">
                <div className="text-2xl font-black text-white/10 font-mono select-none">
                   {String(idx + 1).padStart(2, '0')}
                </div>
                <div className="space-y-2 flex-1">
                   <div className="flex items-center gap-2">
                      <span className="bg-cyan-900/30 text-cyan-400 text-xs font-bold px-2 py-0.5 border border-cyan-500/20">
                        {item.cameraAngle.toUpperCase()}
                      </span>
                   </div>
                   <p className="text-slate-300 font-mono text-sm leading-relaxed">{item.description}</p>
                   <div className="text-xs text-slate-500 border-t border-white/5 pt-2 mt-2">
                      <span className="text-cyan-600 font-bold">VISUAL:</span> {item.visualNotes}
                   </div>
                </div>
             </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between">
          <Button onClick={onBack} variant="ghost"><ArrowLeft /> {t.back}</Button>
          <Button onClick={onNext} variant="primary">{t.next} <ChevronRight /></Button>
      </div>
    </div>
  );
};

// --- STEP 4: VISUALS ---
const Step4Visuals = ({ images, setImages, script, onNext, onBack, t }: any) => {
  
  const handleRegenSingle = async (sceneId: number) => {
    const scene = script.find((s: ScriptItem) => s.id === sceneId);
    if (!scene) return;

    const newImages = [...images];
    const imgIndex = newImages.findIndex(img => img.sceneId === sceneId);
    if (imgIndex === -1) return;

    newImages[imgIndex] = { ...newImages[imgIndex], loading: true, base64: null };
    setImages(newImages);

    try {
       const base64 = await generateLineArt(scene.description, scene.visualNotes);
       const updatedImages = [...newImages];
       updatedImages[imgIndex] = { ...updatedImages[imgIndex], loading: false, base64 };
       setImages(updatedImages);
    } catch (e) {
       const updatedImages = [...newImages];
       updatedImages[imgIndex] = { ...updatedImages[imgIndex], loading: false };
       setImages(updatedImages);
       toast.error(`SCENE ${sceneId} REGEN FAILED`);
    }
  };

  const allLoaded = images.every((img: any) => !img.loading && img.base64);

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-center">
         <h2 className="text-xl font-bold text-cyan-400 tech-font">{t.step4Title}</h2>
       </div>

       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img: GeneratedImage) => (
             <div key={img.sceneId} className="group relative aspect-video bg-black border border-white/10 overflow-hidden">
                {/* Image Display */}
                {img.loading ? (
                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80">
                      <RefreshCw className="w-6 h-6 text-cyan-500 animate-spin mb-2" />
                      <span className="text-[10px] font-mono text-cyan-500 animate-pulse">RENDERING...</span>
                   </div>
                ) : img.base64 ? (
                   <img src={img.base64} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                ) : (
                   <div className="absolute inset-0 flex items-center justify-center text-red-500 text-xs font-mono bg-red-900/10">
                     <AlertTriangle className="w-4 h-4 mr-1" /> ERROR
                   </div>
                )}
                
                {/* Overlay Info */}
                <div className="absolute top-0 left-0 bg-black/60 backdrop-blur text-white text-xs font-bold px-2 py-1 border-b border-r border-white/10">
                   SC-{String(img.sceneId).padStart(2, '0')}
                </div>

                {/* Actions */}
                {!img.loading && (
                   <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                      <button 
                        onClick={() => handleRegenSingle(img.sceneId)}
                        className="bg-cyan-500/20 hover:bg-cyan-500/40 text-cyan-300 border border-cyan-500/50 px-3 py-2 rounded-none flex items-center gap-2 text-xs font-mono tracking-wider transition-all hover:scale-105"
                      >
                        <RefreshCw className="w-3 h-3" /> {t.regenImage}
                      </button>
                   </div>
                )}
             </div>
          ))}
       </div>

       <div className="flex justify-between">
          <Button onClick={onBack} variant="ghost"><ArrowLeft /> {t.back}</Button>
          <Button onClick={onNext} disabled={!allLoaded} variant="primary">{t.next} <ChevronRight /></Button>
       </div>
    </div>
  );
};

// --- STEP 5: FINAL OUTPUT ---
const Step5Final = ({ appState, setAppState, onReset, onBack, t }: any) => {
  const exportRef = useRef<HTMLDivElement>(null);

  const handleExport = async () => {
     if (!exportRef.current) return;
     try {
        const canvas = await html2canvas(exportRef.current, {
           backgroundColor: '#030507',
           scale: 2,
           useCORS: true
        });
        const link = document.createElement('a');
        link.download = `SORA_TACTICAL_MAP_${Date.now()}.png`;
        link.href = canvas.toDataURL();
        link.click();
        toast.success("TACTICAL MAP EXPORTED");
     } catch (e) {
        toast.error("EXPORT FAILED");
     }
  };

  return (
    <div className="space-y-8">
       {/* Header Buttons */}
       <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-cyan-400 tech-font">{t.step5Title}</h2>
       </div>

       {/* EXPORT CONTAINER */}
       <div ref={exportRef} className="bg-[#050505] p-4 border border-white/5 relative overflow-hidden">
          {/* Background pattern */}
          <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #00f3ff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

          {/* TOP DISCLAIMER BANNER */}
           <div className="flex justify-center items-center mb-4 border-b border-white/10 pb-2">
             <div className="text-xs md:text-sm font-bold text-slate-500 tracking-[0.2em] uppercase text-center px-4 py-1 bg-slate-900/50 border border-white/5">
                {t.disclaimer}
             </div>
          </div>

          {/* STORYBOARD GRID (Full Width - 4 Columns) */}
          <div className="grid grid-cols-4 gap-1 bg-black/50 w-full">
            {appState.images.map((img: any) => (
              <div key={img.sceneId} className="relative aspect-video bg-black border border-white/5 overflow-hidden group">
                 {img.base64 ? (
                   <img src={img.base64} className="w-full h-full object-cover grayscale contrast-125" />
                 ) : (
                   <div className="w-full h-full flex items-center justify-center text-slate-700 text-[10px]">NO DATA</div>
                 )}
                 {/* Scene Number Badge (Top Right) */}
                 <div className="absolute top-0 right-0 bg-cyan-500 text-black text-[10px] font-extrabold px-1.5 py-0.5 z-10">
                    SC-{String(img.sceneId).padStart(2, '0')}
                 </div>
              </div>
            ))}
          </div>

          {/* BOTTOM: CORE NARRATIVE (Tight Spacing) */}
          <div className="mt-2">
             <h4 className="text-[10px] font-bold text-cyan-600 mb-1 tracking-widest uppercase">{t.coreNarrative}</h4>
             <p className="text-slate-400 text-xs font-mono leading-relaxed whitespace-pre-wrap max-w-none bg-black/30 p-2 border border-white/5">
               {appState.input.prompt || "NO NARRATIVE DATA"}
             </p>
          </div>
       </div>

       {/* FOOTER ACTIONS */}
       <div className="flex flex-wrap justify-between items-center gap-4">
          <Button onClick={onBack} variant="ghost"><ArrowLeft /> {t.back}</Button>
          
          <div className="flex gap-4">
            <Button onClick={onReset} variant="danger">
                <RefreshCw className="w-4 h-4" /> {t.reset}
            </Button>
            <Button onClick={handleExport} variant="primary">
                <Download className="w-4 h-4" /> {t.export}
            </Button>
          </div>
       </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---
function App() {
  const [appState, setAppState] = useState<AppState>({ ...INITIAL_STATE, language: 'CN' });
  const t = TEXTS[appState.language];

  useEffect(() => {
    const saved = localStorage.getItem('sora_lang');
    if (saved && (saved === 'CN' || saved === 'EN')) {
      setAppState(prev => ({ ...prev, language: saved }));
    }
  }, []);

  const setLang = (l: 'CN' | 'EN') => {
    setAppState(prev => ({ ...prev, language: l }));
    localStorage.setItem('sora_lang', l);
  };

  // Reset Project logic
  const handleReset = () => {
    if (confirm(appState.language === 'CN' ? '确定要新建项目吗？当前数据将丢失。' : 'Reset project? All data will be lost.')) {
       setAppState({ ...INITIAL_STATE, language: appState.language });
       toast.success(appState.language === 'CN' ? '项目已重置' : 'PROJECT RESET');
    }
  };

  const nextStep = () => setAppState(prev => ({ ...prev, step: (prev.step + 1) as AppStep }));
  const prevStep = () => setAppState(prev => ({ ...prev, step: (prev.step - 1) as AppStep }));

  // --- CORE LOGIC INTEGRATION ---
  const handleGenerateScript = async () => {
    setAppState(prev => ({ ...prev, isGeneratingScript: true, step: AppStep.SCRIPT }));
    
    try {
      const script = await generateScript(appState.input.prompt, appState.config.shotCount, appState.config.duration);
      setAppState(prev => ({ ...prev, script, isGeneratingScript: false }));
    } catch (e) {
      toast.error("SCRIPT GENERATION FAILED");
      setAppState(prev => ({ ...prev, isGeneratingScript: false, step: AppStep.CONFIG }));
    }
  };

  const handleGenerateImages = async () => {
    setAppState(prev => ({ ...prev, step: AppStep.VISUALS }));
    
    // Initialize placeholders
    const placeholders = appState.script.map(s => ({
      sceneId: s.id,
      base64: null,
      loading: true,
      promptUsed: s.description
    }));
    setAppState(prev => ({ ...prev, images: placeholders }));

    // Parallel Generation
    for (let i = 0; i < appState.script.length; i++) {
      const item = appState.script[i];
      generateLineArt(item.description, item.visualNotes)
        .then(base64 => {
           setAppState(prev => {
             const newImages = [...prev.images];
             newImages[i] = { ...newImages[i], base64, loading: false };
             return { ...prev, images: newImages };
           });
        })
        .catch(() => {
           setAppState(prev => {
             const newImages = [...prev.images];
             newImages[i] = { ...newImages[i], loading: false }; // Error state
             return { ...prev, images: newImages };
           });
        });
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0 font-sans selection:bg-cyan-500/30">
      <Toaster 
        position="top-center"
        toastOptions={{
          style: { background: '#0a0a0a', color: '#fff', border: '1px solid #333', fontFamily: 'JetBrains Mono' }
        }}
      />
      <div className="fixed inset-0 scanline-overlay"></div>

      {/* Header */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-black/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-4">
            <SoraLogo />
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-wider uppercase">
                {t.title}
              </h1>
              <p className="text-[10px] text-cyan-500 font-mono tracking-[0.2em]">
                {t.subtitle}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button onClick={() => setLang('CN')} className={`text-xs font-bold px-2 py-1 ${appState.language === 'CN' ? 'text-cyan-400 border-b border-cyan-400' : 'text-slate-600'}`}>CN</button>
            <span className="text-slate-700">/</span>
            <button onClick={() => setLang('EN')} className={`text-xs font-bold px-2 py-1 ${appState.language === 'EN' ? 'text-cyan-400 border-b border-cyan-400' : 'text-slate-600'}`}>EN</button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 md:py-12 max-w-7xl relative z-10">
        {appState.step === AppStep.INPUT && (
          <Step1Input 
            data={appState.input} 
            setData={(input: any) => setAppState(prev => ({ ...prev, input }))} 
            onNext={() => setAppState(prev => ({ ...prev, step: AppStep.CONFIG }))}
            t={t}
          />
        )}

        {appState.step === AppStep.CONFIG && (
          <Step2Config 
            config={appState.config} 
            setConfig={(config: any) => setAppState(prev => ({ ...prev, config }))}
            onNext={handleGenerateScript}
            onBack={prevStep}
            t={t}
          />
        )}

        {appState.step === AppStep.SCRIPT && (
          <Step3Script 
            script={appState.script} 
            setScript={(script: any) => setAppState(prev => ({ ...prev, script }))}
            onNext={handleGenerateImages}
            onBack={prevStep}
            generating={appState.isGeneratingScript}
            t={t}
          />
        )}

        {appState.step === AppStep.VISUALS && (
          <Step4Visuals 
            images={appState.images} 
            setImages={(images: any) => setAppState(prev => ({ ...prev, images }))}
            script={appState.script}
            onNext={nextStep}
            onBack={prevStep}
            t={t}
          />
        )}

        {appState.step === AppStep.FINAL && (
          <Step5Final 
            appState={appState} 
            setAppState={setAppState}
            onReset={handleReset}
            onBack={prevStep}
            t={t}
          />
        )}
      </main>

      {/* Floating Footer Progress */}
      <div className="fixed bottom-0 left-0 w-full h-1 bg-slate-900 z-50">
        <div 
          className="h-full bg-cyan-500 shadow-[0_0_15px_#00f3ff] transition-all duration-500"
          style={{ width: `${(appState.step / 5) * 100}%` }}
        ></div>
      </div>
    </div>
  );
}

export default App;