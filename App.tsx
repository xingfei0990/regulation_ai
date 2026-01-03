import React, { useState } from 'react';
import RegulationList from './components/RegulationList';
import ImageEditor from './components/ImageEditor';
import ImageAnalyzer from './components/ImageAnalyzer';
import AIChat from './components/AIChat';
import DocQA from './components/DocQA';
import { AppView, Regulation } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [customDocuments, setCustomDocuments] = useState<Regulation[]>([]);

  const handleUpload = (newReg: Regulation) => {
    setCustomDocuments(prev => [newReg, ...prev]);
  };

  const handleGoToDocQA = (regId?: string) => {
    setView(AppView.DOC_QA);
  };

  const NavItem: React.FC<{ target: AppView; label: string; icon?: React.ReactNode }> = ({ target, label, icon }) => (
    <button
      onClick={() => setView(target)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
        view === target 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView(AppView.DASHBOARD)}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              AutoRegs <span className="text-blue-500">智库</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            <NavItem 
              target={AppView.DASHBOARD} 
              label="法规库" 
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
            />
             <NavItem 
              target={AppView.DOC_QA} 
              label="文档问答" 
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            />
            <NavItem 
              target={AppView.CHAT} 
              label="通用 AI" 
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>}
            />
            <NavItem 
              target={AppView.ANALYZER} 
              label="合规分析" 
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>}
            />
            <NavItem 
              target={AppView.EDITOR} 
              label="视觉编辑" 
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
            />
          </nav>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
             <button 
                className="p-2 text-slate-400 hover:text-white" 
                onClick={() => setView(view === AppView.DASHBOARD ? AppView.CHAT : AppView.DASHBOARD)}
             >
                {view === AppView.DASHBOARD ? '打开 AI 助手' : '返回主页'}
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {view === AppView.DASHBOARD && (
          <div className="animate-fade-in">
            <div className="mb-10 text-center max-w-3xl mx-auto">
              <h1 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                汽车法规智能平台
              </h1>
              <p className="text-lg text-slate-400">
                利用下一代 AI 工具，轻松驾驭复杂的自动驾驶法规（ECE, GB, ISO）。
              </p>
              <div className="mt-8 flex justify-center gap-4 flex-wrap">
                <button 
                  onClick={() => setView(AppView.CHAT)}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold shadow-lg shadow-blue-900/40 transition-all transform hover:-translate-y-1 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  咨询 AI 助手
                </button>
                <button 
                  onClick={() => setView(AppView.ANALYZER)}
                  className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold border border-slate-700 transition-all transform hover:-translate-y-1"
                >
                  合规分析
                </button>
              </div>
            </div>
            <RegulationList 
               customRegulations={customDocuments} 
               onUpload={handleUpload}
               onSelectDoc={handleGoToDocQA}
            />
          </div>
        )}

        {view === AppView.DOC_QA && (
           <div className="animate-fade-in">
             <div className="flex items-center gap-2 mb-6">
               <button onClick={() => setView(AppView.DASHBOARD)} className="text-slate-400 hover:text-white transition-colors">
                  &larr; 返回仪表盘
               </button>
             </div>
             <DocQA customDocuments={customDocuments} />
           </div>
        )}

        {view === AppView.EDITOR && (
          <div className="animate-fade-in">
             <div className="flex items-center gap-2 mb-6">
               <button onClick={() => setView(AppView.DASHBOARD)} className="text-slate-400 hover:text-white transition-colors">
                  &larr; 返回仪表盘
               </button>
             </div>
            <ImageEditor />
          </div>
        )}

        {view === AppView.ANALYZER && (
          <div className="animate-fade-in">
             <div className="flex items-center gap-2 mb-6">
               <button onClick={() => setView(AppView.DASHBOARD)} className="text-slate-400 hover:text-white transition-colors">
                  &larr; 返回仪表盘
               </button>
             </div>
            <ImageAnalyzer />
          </div>
        )}

        {view === AppView.CHAT && (
          <div className="animate-fade-in">
             <div className="flex items-center gap-2 mb-6">
               <button onClick={() => setView(AppView.DASHBOARD)} className="text-slate-400 hover:text-white transition-colors">
                  &larr; 返回仪表盘
               </button>
             </div>
            <AIChat />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#0f172a] py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            © 2024 AutoRegs AI. Powered by Google Gemini.
          </p>
          <div className="flex justify-center gap-6 mt-4 text-xs text-slate-600">
            <span>UN ECE Regulations</span>
            <span>GB Standards (中国)</span>
            <span>ISO 26262 Safety</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;