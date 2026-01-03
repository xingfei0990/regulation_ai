import React, { useState, useRef } from 'react';
import { analyzeImageWithGemini, fileToGenerativePart } from '../services/geminiService';
import { Button, Card, Spinner } from './UI';
import { ProcessingState } from '../types';

const ImageAnalyzer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('分析此图片是否符合标准汽车安全法规。识别任何潜在的危险或违规特征。');
  const [analysis, setAnalysis] = useState<string>('');
  const [status, setStatus] = useState<ProcessingState>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setAnalysis('');
      setStatus('idle');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !prompt) return;

    setStatus('processing');
    try {
      const part = await fileToGenerativePart(selectedFile);
      const result = await analyzeImageWithGemini(part.inlineData.data, prompt, selectedFile.type);
      setAnalysis(result);
      setStatus('success');
    } catch (error) {
      console.error(error);
      setAnalysis('分析图片失败，请重试。');
      setStatus('error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-100 mb-2">法规合规性分析</h2>
        <p className="text-slate-400">
          上传技术图纸、传感器布局或道路场景。<span className="text-purple-400 font-mono">Gemini 3 Pro</span> 将根据法规框架对其进行分析。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left Column: Image Input */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="h-full">
             <div 
              className="aspect-square w-full border-2 border-dashed border-slate-700 rounded-lg flex flex-col items-center justify-center p-2 cursor-pointer hover:border-purple-500/50 transition-colors bg-slate-900/50 overflow-hidden relative"
              onClick={() => fileInputRef.current?.click()}
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded" />
              ) : (
                <div className="text-center p-6">
                  <svg className="w-10 h-10 text-slate-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="text-slate-400 text-sm">选择文档或照片</span>
                </div>
              )}
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </div>
            
            <div className="mt-4">
               <label className="block text-xs font-semibold uppercase text-slate-500 mb-2 tracking-wider">分析重点</label>
               <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 min-h-[100px]"
               />
            </div>

            <Button 
              onClick={handleAnalyze} 
              disabled={!selectedFile || !prompt || status === 'processing'}
              className="w-full mt-4 bg-purple-600 hover:bg-purple-500 shadow-purple-900/50"
            >
               {status === 'processing' ? <><Spinner /> 分析中...</> : '运行合规检查'}
            </Button>
          </Card>
        </div>

        {/* Right Column: Text Output */}
        <div className="lg:col-span-3">
          <Card title="分析报告" className="h-full min-h-[500px] flex flex-col">
            <div className="flex-1 bg-slate-900/50 rounded-lg p-6 border border-slate-700/50 overflow-y-auto max-h-[600px]">
              {status === 'processing' ? (
                 <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <Spinner />
                    <p className="text-slate-400 animate-pulse">正在分析视觉特征...</p>
                    <div className="text-xs text-slate-600 max-w-xs text-center">正在对照 ECE R157, GB/T 标准及安全协议进行检查。</div>
                 </div>
              ) : analysis ? (
                <div className="prose prose-invert prose-sm max-w-none">
                  <div className="whitespace-pre-wrap leading-relaxed text-slate-300">
                    {analysis}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-600 italic">
                  分析完成后报告将显示在此处。
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ImageAnalyzer;