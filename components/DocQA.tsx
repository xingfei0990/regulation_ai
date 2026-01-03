import React, { useState, useRef, useEffect } from 'react';
import { Regulation, ChatMessage, ProcessingState } from '../types';
import { Button, Card, Spinner, Badge } from './UI';
import { queryDocument } from '../services/geminiService';

interface DocQAProps {
  customDocuments: Regulation[];
}

const DocQA: React.FC<DocQAProps> = ({ customDocuments }) => {
  const [selectedDocId, setSelectedDocId] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ProcessingState>('idle');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedDoc = customDocuments.find(d => d.id === selectedDocId);

  useEffect(() => {
    if (customDocuments.length > 0 && !selectedDocId) {
      setSelectedDocId(customDocuments[0].id);
    }
  }, [customDocuments, selectedDocId]);

  useEffect(() => {
    // Reset chat when document changes
    if (selectedDoc) {
      setMessages([{
        role: 'model',
        text: `已加载文档：${selectedDoc.title}。\n您可以问我任何关于该文档内容的问题，例如“纳税总额是多少？”或“所有的收入来源有哪些？”`,
        timestamp: Date.now()
      }]);
    } else {
        setMessages([{
            role: 'model',
            text: `请先在“法规库”页面上传文档，或在左侧选择一个现有文档。`,
            timestamp: Date.now()
        }]);
    }
  }, [selectedDocId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !selectedDoc?.fileObject || status === 'processing') return;

    const userMsg: ChatMessage = {
      role: 'user',
      text: input,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setStatus('processing');

    try {
      const responseText = await queryDocument(
        selectedDoc.fileObject,
        userMsg.text,
        messages.map(m => ({ role: m.role, text: m.text }))
      );

      setMessages(prev => [...prev, {
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      }]);
      setStatus('success');
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'model',
        text: "抱歉，分析文档时出现错误。请确保文档格式（图片/PDF）受支持。",
        timestamp: Date.now()
      }]);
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
    <div className="max-w-6xl mx-auto h-[calc(100vh-12rem)] min-h-[500px] flex gap-6">
      {/* Sidebar: Document List */}
      <div className="w-1/3 hidden md:flex flex-col gap-4">
        <Card title="我的文档" className="flex-1 flex flex-col overflow-hidden">
          {customDocuments.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-4 text-center">
              <svg className="w-10 h-10 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-sm">暂无上传文档</p>
              <p className="text-xs mt-1 text-slate-600">请前往“法规库”上传</p>
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto pr-2">
              {customDocuments.map(doc => (
                <button
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedDocId === doc.id
                      ? 'bg-blue-900/30 border-blue-500/50 shadow-md'
                      : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="font-medium text-slate-200 truncate">{doc.title}</div>
                  <div className="flex justify-between items-center mt-2">
                     <span className="text-xs text-slate-500">{doc.code}</span>
                     <Badge text={doc.category} color="yellow" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col p-0 overflow-hidden bg-slate-900/50 border-slate-700">
         <div className="p-4 border-b border-slate-700 bg-slate-800/30 flex justify-between items-center">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2">
               <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
               </svg>
               {selectedDoc ? selectedDoc.title : '未选择文档'}
            </h3>
            {selectedDoc && (
               <span className="text-xs text-slate-500 px-2 py-1 bg-slate-800 rounded border border-slate-700">
                  {selectedDoc.fileObject?.type || 'Unknown Type'}
               </span>
            )}
         </div>

        {/* Messages */}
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
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-slate-800 border-t border-slate-700">
          <div className="relative flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!selectedDoc}
              placeholder={selectedDoc ? "基于文档内容提问..." : "请先选择一个文档"}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 pr-12 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 resize-none max-h-32 min-h-[56px] scrollbar-thin disabled:opacity-50"
              rows={1}
            />
            <Button 
              onClick={handleSend}
              disabled={!input.trim() || status === 'processing' || !selectedDoc}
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
        </div>
      </Card>
    </div>
  );
};

export default DocQA;