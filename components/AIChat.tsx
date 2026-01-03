import React, { useState, useRef, useEffect } from 'react';
import { createRegulationChat } from '../services/geminiService';
import { Button, Card, Spinner } from './UI';
import { ChatMessage, ProcessingState } from '../types';
import { GenerateContentResponse } from '@google/genai';

const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: '您好！我是您的法规 AI 助手。已升级至 Gemini 3 Pro 模型，并接入实时搜索能力。请问有什么关于汽车标准（如 UN R157, GB/T, ISO）的问题吗？',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ProcessingState>('idle');
  const chatSessionRef = useRef(createRegulationChat());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || status === 'processing') return;

    const userMessage: ChatMessage = {
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setStatus('processing');

    // Create a temporary placeholder for the model response
    const tempId = Date.now() + 1;
    setMessages(prev => [...prev, { role: 'model', text: '', timestamp: tempId }]);

    try {
      const resultStream = await chatSessionRef.current.sendMessageStream({ message: userMessage.text });
      
      let fullText = '';
      let collectedSources: { title: string; uri: string }[] = [];

      for await (const chunk of resultStream) {
        const c = chunk as GenerateContentResponse;
        
        // Accumulate Text
        if (c.text) {
          fullText += c.text;
        }

        // Extract Grounding Metadata (Sources)
        // Note: Metadata might appear in any chunk, often towards the end
        const groundingMetadata = c.candidates?.[0]?.groundingMetadata;
        if (groundingMetadata?.groundingChunks) {
          const webChunks = groundingMetadata.groundingChunks
            .map((chunk: any) => chunk.web)
            .filter((web: any) => web && web.uri && web.title);
          
          if (webChunks.length > 0) {
             // Create a map to deduplicate by URI
             const existingUris = new Set(collectedSources.map(s => s.uri));
             webChunks.forEach((source: any) => {
               if (!existingUris.has(source.uri)) {
                 collectedSources.push({ title: source.title, uri: source.uri });
                 existingUris.add(source.uri);
               }
             });
          }
        }

        // Update message state
        setMessages(prev => prev.map(msg => 
          msg.timestamp === tempId ? { 
            ...msg, 
            text: fullText,
            sources: collectedSources.length > 0 ? [...collectedSources] : undefined
          } : msg
        ));
      }
      
      setStatus('success');
    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(msg => 
        msg.timestamp === tempId ? { ...msg, text: "抱歉，咨询法规库时遇到错误，请稍后重试。" } : msg
      ));
      setStatus('error');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-12rem)] min-h-[500px] flex flex-col">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-100 mb-1">法规 AI 助手</h2>
        <p className="text-slate-400 text-sm">由 <span className="text-purple-400 font-mono">gemini-3-pro</span> 驱动 • <span className="text-green-400">支持实时搜索</span></p>
      </div>

      <Card className="flex-1 flex flex-col p-0 overflow-hidden bg-slate-900/50 border-slate-700">
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div 
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'
                }`}
              >
                {msg.text || (
                  <div className="flex items-center gap-2 text-slate-400 h-5">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></span>
                  </div>
                )}
              </div>
              
              {/* Sources Display for Model Messages */}
              {msg.role === 'model' && msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 max-w-[85%] animate-fade-in">
                  <p className="text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider pl-1">参考来源</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.sources.map((source, sIdx) => (
                      <a 
                        key={sIdx}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/50 hover:border-blue-500/50 rounded-md px-2.5 py-1.5 text-xs text-slate-300 hover:text-blue-300 transition-all truncate max-w-full"
                      >
                        <span className="truncate max-w-[200px]">{source.title}</span>
                        <svg className="w-3 h-3 flex-shrink-0 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-800 border-t border-slate-700">
          <div className="relative flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="询问关于合规性、中欧标准差异或安全要求的问题..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 pr-12 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 resize-none max-h-32 min-h-[56px] scrollbar-thin"
              rows={1}
            />
            <Button 
              onClick={handleSend}
              disabled={!input.trim() || status === 'processing'}
              className="absolute right-2 bottom-2 p-2 h-10 w-10 !rounded-lg !px-0 bg-blue-600 hover:bg-blue-500 flex items-center justify-center"
            >
              {status === 'processing' ? (
                <Spinner />
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              )}
            </Button>
          </div>
          <div className="text-center mt-2">
            <p className="text-xs text-slate-500">AI 基于 Google Search 提供实时信息。请核实重要法规。</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AIChat;