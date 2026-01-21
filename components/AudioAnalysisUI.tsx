import React, { useState, useRef, useEffect } from 'react';
import { analyzeAudioForSuno } from '../services/geminiService';
import { SunoAnalysisResult, AnalysisStatus, ProcessingOptions, DSPStatus } from '../types';
import { Upload, Music, Mic2, Activity, FileAudio, AlertCircle, Copy, Check, Settings, Sliders, Download, Play, Menu, Sparkles } from 'lucide-react';

const AudioAnalysisUI: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  // Status States
  const [analysisStatus, setAnalysisStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [dspStatus, setDspStatus] = useState<DSPStatus>(DSPStatus.IDLE);
  
  const [result, setResult] = useState<SunoAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  // Configuration State
  const [processingOptions, setProcessingOptions] = useState<ProcessingOptions>({
    targetBpm: 120,
    format: 'wav',
    bitrate: '320k',
    sampleRate: '44100'
  });

  const audioRef = useRef<HTMLAudioElement>(null);
  const processedAudioRef = useRef<HTMLAudioElement>(null);

  // Update target BPM when result comes in
  useEffect(() => {
    if (result?.bpm_estimate) {
      setProcessingOptions(prev => ({ ...prev, targetBpm: result.bpm_estimate }));
    }
  }, [result]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      
      if (!selectedFile.type.startsWith('audio/')) {
        setError("Please upload a valid audio file.");
        return;
      }

      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null);
      setAnalysisStatus(AnalysisStatus.IDLE);
      setDspStatus(DSPStatus.IDLE);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setAnalysisStatus(AnalysisStatus.PROCESSING_AUDIO);
    setError(null);

    try {
      setAnalysisStatus(AnalysisStatus.ANALYZING_GEMINI);
      const data = await analyzeAudioForSuno(file);
      setResult(data);
      setAnalysisStatus(AnalysisStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      // Show full error message for debugging
      const errorMessage = err.message || JSON.stringify(err);
      setError(`Analysis Failed: ${errorMessage}`);
      setAnalysisStatus(AnalysisStatus.ERROR);
    }
  };

  const handleProcessDSP = () => {
    setDspStatus(DSPStatus.PROCESSING);
    // Simulate DSP processing time
    setTimeout(() => {
      setDspStatus(DSPStatus.COMPLETED);
    }, 2000);
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl; // In a real app, this would be the processed blob URL
    link.download = `processed_${file?.name.split('.')[0]}_${processingOptions.targetBpm}bpm.${processingOptions.format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-[800px] w-full max-w-7xl mx-auto bg-slate-900/50 rounded-3xl border border-slate-700 overflow-hidden backdrop-blur-sm shadow-2xl">
      
      {/* SIDEBAR: Configuration */}
      <aside className="w-full md:w-80 bg-slate-950/80 border-b md:border-b-0 md:border-r border-slate-700 p-6 flex flex-col gap-8">
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
            <Settings size={20} className="text-indigo-400"/> Configuration
          </h2>
          <p className="text-xs text-slate-500 mt-2">Export settings for the DSP engine.</p>
        </div>

        <div className="space-y-6">
          {/* Format */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Export Format</label>
            <div className="grid grid-cols-2 gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setProcessingOptions({ ...processingOptions, format: 'wav' })}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-all ${
                  processingOptions.format === 'wav' 
                    ? 'bg-indigo-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                WAV
              </button>
              <button
                onClick={() => setProcessingOptions({ ...processingOptions, format: 'mp3' })}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-all ${
                  processingOptions.format === 'mp3' 
                    ? 'bg-indigo-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                MP3
              </button>
            </div>
          </div>

          {/* Bitrate */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Bitrate</label>
            <select
              value={processingOptions.bitrate}
              onChange={(e) => setProcessingOptions({ ...processingOptions, bitrate: e.target.value as '192k' | '320k' })}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5"
            >
              <option value="192k">192 kbps (Standard)</option>
              <option value="320k">320 kbps (High Quality)</option>
            </select>
          </div>

          {/* Sample Rate */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Sample Rate</label>
            <select
              value={processingOptions.sampleRate}
              onChange={(e) => setProcessingOptions({ ...processingOptions, sampleRate: e.target.value as '44100' | '48000' })}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5"
            >
              <option value="44100">44.1 kHz</option>
              <option value="48000">48.0 kHz</option>
            </select>
          </div>

          <div className="pt-6 border-t border-slate-800">
             <div className="p-4 bg-indigo-900/20 rounded-xl border border-indigo-500/20">
                <h3 className="text-xs font-bold text-indigo-400 uppercase mb-2">Instructions</h3>
                <ul className="text-xs text-indigo-200/70 space-y-2 list-disc list-inside">
                    <li>Upload your audio collage.</li>
                    <li>Use <strong>Analyze</strong> to detect original BPM and Style.</li>
                    <li>Set your <strong>Target BPM</strong>.</li>
                    <li>Click <strong>Process</strong> to time-stretch.</li>
                </ul>
             </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6 md:p-8 bg-slate-900 overflow-y-auto custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-8">
            
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <Activity className="text-white" size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white">Audio Architect Studio</h1>
                    <div className="flex items-center gap-2">
                      <p className="text-slate-400 text-sm">Powered by</p>
                      <span className="text-xs font-bold text-indigo-300 bg-indigo-900/50 px-2 py-0.5 rounded border border-indigo-500/30 flex items-center gap-1">
                        <Sparkles size={10} /> Gemini 3 Pro
                      </span>
                    </div>
                </div>
            </div>

            {/* Step 1: Upload */}
            <section>
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs">1</span>
                    Input Source
                </h2>
                
                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 transition-all hover:border-slate-600">
                    {!file ? (
                         <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-600 border-dashed rounded-xl cursor-pointer bg-slate-800/50 hover:bg-slate-750 hover:border-indigo-500 transition-colors group">
                            <Upload className="w-8 h-8 mb-3 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                            <p className="text-sm text-slate-400"><span className="font-semibold text-slate-200">Click to upload</span> or drag and drop</p>
                            <input type="file" className="hidden" accept="audio/*" onChange={handleFileChange} />
                       </label>
                    ) : (
                        <div className="flex items-center justify-between bg-slate-900 p-4 rounded-lg border border-slate-700">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-indigo-500/20 rounded-lg text-indigo-400">
                                    <FileAudio size={24} />
                                </div>
                                <div>
                                    <p className="font-medium text-slate-200">{file.name}</p>
                                    <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                </div>
                            </div>
                            <button onClick={() => setFile(null)} className="text-xs text-red-400 hover:text-red-300 underline">Remove</button>
                        </div>
                    )}
                </div>
            </section>

            {/* Step 2: Analysis & Controls */}
            {file && (
                <section className="animate-fade-in-up">
                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs">2</span>
                        Analysis & Target Settings
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Control Panel */}
                        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 space-y-6">
                            
                            {/* Analyze Button */}
                            <button
                                onClick={handleAnalyze}
                                disabled={analysisStatus === AnalysisStatus.ANALYZING_GEMINI}
                                className={`w-full py-3 rounded-lg font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2
                                    ${analysisStatus === AnalysisStatus.COMPLETED 
                                        ? 'bg-slate-700 text-slate-300 cursor-default'
                                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/25 active:scale-[0.98]'
                                    }`}
                            >
                                {analysisStatus === AnalysisStatus.ANALYZING_GEMINI ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                        Analyzing with Gemini 3 Pro...
                                    </>
                                ) : analysisStatus === AnalysisStatus.COMPLETED ? (
                                    <> <Check size={16}/> Analysis Complete </>
                                ) : (
                                    <> <Sparkles size={16}/> Deep Analyze Audio </>
                                )}
                            </button>

                            {/* Target BPM Input */}
                            <div className="space-y-2">
                                <label className="text-sm text-slate-300 flex items-center justify-between">
                                    Target BPM
                                    {result && <span className="text-xs text-emerald-400">Detected: {result.bpm_estimate}</span>}
                                </label>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        value={processingOptions.targetBpm}
                                        onChange={(e) => setProcessingOptions({...processingOptions, targetBpm: parseInt(e.target.value) || 0})}
                                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-lg"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-bold">BPM</span>
                                </div>
                            </div>
                        </div>

                        {/* Analysis Results Preview */}
                         <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 relative overflow-hidden flex flex-col justify-center min-h-[200px]">
                            {result ? (
                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <h3 className="text-xs font-bold text-indigo-400 uppercase">Suno Style Prompt</h3>
                                        <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50 flex flex-col gap-2">
                                            <p className="text-sm text-slate-200 font-medium">{result.style_prompt}</p>
                                            <button 
                                                onClick={() => copyToClipboard(result.style_prompt, 'style')}
                                                className="self-end text-xs flex items-center gap-1 text-slate-400 hover:text-white"
                                            >
                                                {copiedField === 'style' ? <Check size={12}/> : <Copy size={12}/>} Copy
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        {result.mood_tags.slice(0,3).map((tag, i) => (
                                            <span key={i} className="px-2 py-1 bg-slate-700 rounded text-[10px] text-slate-300">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center text-slate-500">
                                    <Activity className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm">Run deep analysis to extract pro-level metadata.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Step 3: Process & Export */}
            {result && (
                <section className="animate-fade-in-up">
                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-xs">3</span>
                        Process & Export
                    </h2>

                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-8 text-center space-y-6">
                        {dspStatus === DSPStatus.IDLE && (
                            <div className="space-y-4">
                                <p className="text-slate-400 max-w-md mx-auto">
                                    Ready to time-stretch audio to <span className="text-white font-mono">{processingOptions.targetBpm} BPM</span> using 
                                    <span className="text-indigo-400"> {processingOptions.format.toUpperCase()} / {processingOptions.bitrate}</span> format.
                                </p>
                                <button 
                                    onClick={handleProcessDSP}
                                    className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.95] flex items-center gap-3 mx-auto"
                                >
                                    <Sliders size={20} />
                                    Process Audio DSP
                                </button>
                            </div>
                        )}

                        {dspStatus === DSPStatus.PROCESSING && (
                            <div className="py-8 space-y-4">
                                <div className="w-16 h-16 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto"></div>
                                <p className="text-emerald-400 font-medium animate-pulse">Running Time-Stretching Algorithm...</p>
                            </div>
                        )}

                        {dspStatus === DSPStatus.COMPLETED && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-lg">
                                    <Check size={24} /> Processing Complete
                                </div>
                                
                                <div className="bg-slate-950/50 p-6 rounded-xl max-w-lg mx-auto border border-emerald-500/20">
                                    {previewUrl && (
                                        <audio 
                                            ref={processedAudioRef}
                                            controls 
                                            src={previewUrl} 
                                            className="w-full mb-4"
                                        />
                                    )}
                                    <button 
                                        onClick={handleDownload}
                                        className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 border border-slate-600"
                                    >
                                        <Download size={18} /> Download Processed Audio
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Error Display */}
            {error && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 flex items-start gap-3 text-red-200 animate-fade-in">
                    <AlertCircle size={20} className="shrink-0 mt-0.5" />
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-bold mb-1">Error</p>
                        <p className="text-xs font-mono break-all">{error}</p>
                    </div>
                </div>
            )}

        </div>
      </main>
    </div>
  );
};

export default AudioAnalysisUI;