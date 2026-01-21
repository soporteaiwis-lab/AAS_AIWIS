import React from 'react';
import AudioAnalysisUI from './components/AudioAnalysisUI';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-indigo-500/30 p-4 md:p-8 flex items-center justify-center">
      <div className="relative z-10 w-full max-w-7xl">
        <AudioAnalysisUI />
      </div>
      
      {/* Background Decor */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[128px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[128px]"></div>
      </div>
    </div>
  );
};

export default App;