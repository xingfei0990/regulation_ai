import React, { useState, useRef } from 'react';
import { editImageWithGemini, fileToGenerativePart } from '../services/geminiService';
import { Button, Card, Spinner } from './UI';
import { ProcessingState } from '../types';

const ImageEditor: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<ProcessingState>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultUrl(null);
      setStatus('idle');
    }
  };

  const handleEdit = async () => {
    if (!selectedFile || !prompt) return;

    setStatus('processing');
    try {
      const part = await fileToGenerativePart(selectedFile);
      const result = await editImageWithGemini(part.inlineData.data, prompt, selectedFile.type);
      
      if (result.imageUrl) {
        setResultUrl(result.imageUrl);
        setStatus('success');
      } else {
        console.warn("No image returned, possibly only text", result.text);
        setStatus('error');
      }
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-100 mb-2">可视化法规合规编辑器</h2>
        <p className="text-slate-400">
          上传车辆模型或场景数据，使用 <span className="text-blue-400 font-mono">Gemini 2.5 Flash</span> 进行修改。
          尝试提示词如“在车顶添加激光雷达”或“将环境改为雪天”。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <Card title="源素材" className="flex flex-col h-full">
          <div 
            className="flex-1 min-h-[300px] border-2 border-dashed border-slate-700 rounded-lg flex flex-col items-center justify-center p-4 cursor-pointer hover:border-blue-500/50 transition-colors bg-slate-900/50"
            onClick={() => fileInputRef.current?.click()}
          >
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="max-h-[400px] w-full object-contain rounded" />
            ) : (
              <div className="text-center">
                <svg className="w-12 h-12 text-slate-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-slate-400 font-medium">点击上传车辆图片</p>
                <p className="text-slate-600 text-sm mt-1">支持 PNG, JPG 格式</p>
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

          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">修改提示词</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="例如：移除人行横道标记..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                rows={3}
              />
            </div>
            
            <Button 
              onClick={handleEdit} 
              disabled={!selectedFile || !prompt || status === 'processing'}
              className="w-full"
            >
              {status === 'processing' ? <><Spinner /> 生成中...</> : '生成预览'}
            </Button>
          </div>
        </Card>

        {/* Output Section */}
        <Card title="生成结果" className="flex flex-col h-full min-h-[400px]">
          <div className="flex-1 flex items-center justify-center bg-slate-900/50 rounded-lg border border-slate-700/50 overflow-hidden relative">
            {status === 'processing' && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-10">
                <div className="text-center">
                  <Spinner />
                  <p className="text-blue-400 mt-4 text-sm animate-pulse">正在咨询生成模型...</p>
                </div>
              </div>
            )}
            
            {resultUrl ? (
              <img src={resultUrl} alt="Generated" className="w-full h-full object-contain" />
            ) : (
              <div className="text-slate-600 text-sm italic">
                {status === 'error' ? '生成失败，请重试。' : 'AI 输出结果将显示在这里'}
              </div>
            )}
          </div>
          {resultUrl && (
             <div className="mt-4 flex justify-end">
                <Button variant="outline" onClick={() => {
                   const a = document.createElement('a');
                   a.href = resultUrl;
                   a.download = 'autoregs-edit.png';
                   a.click();
                }}>下载图片</Button>
             </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default ImageEditor;