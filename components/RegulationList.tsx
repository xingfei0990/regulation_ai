import React, { useState, useMemo, useRef } from 'react';
import { Regulation } from '../types';
import { Card, Badge, Button } from './UI';

const STATIC_REGULATIONS: Regulation[] = [
  {
    id: '1',
    code: 'UN R157',
    title: '自动车道保持系统 (ALKS)',
    region: 'EU',
    description: '规定了关于自动车道保持系统（ALKS）车辆审批的统一规定。',
    category: 'Autonomous',
    url: 'https://unece.org/transport/vehicle-regulations-wp29/resolution-construction-vehicles-re3'
  },
  {
    id: '2',
    code: 'GB/T 40429-2021',
    title: '汽车驾驶自动化分级',
    region: 'CN',
    description: '中国国家标准，定义了驾驶自动化等级，类似于 SAE J3016 但针对中国市场进行了适配。',
    category: 'Autonomous',
    url: 'http://c.gb688.cn/bzgk/gb/std_list_type?p.p1=0&p.p90=circulation_date&p.p91=desc'
  },
  {
    id: '3',
    code: 'ISO 26262',
    title: '道路车辆 – 功能安全',
    region: 'Global',
    description: '针对量产汽车电气和/或电子系统的功能安全国际标准。',
    category: 'Safety',
    url: 'https://www.iso.org/standard/43464.html'
  },
  {
    id: '4',
    code: 'UN R155',
    title: '网络安全与网络安全管理体系',
    region: 'EU',
    description: '要求制造商必须拥有经认证的网络安全管理体系 (CSMS)。',
    category: 'Safety',
    url: 'https://unece.org/transport/vehicle-regulations'
  },
  {
    id: '5',
    code: 'GB 1589-2016',
    title: '汽车、挂车及汽车列车外廓尺寸、轴荷及质量限值',
    region: 'CN',
    description: '中国关于车辆设计、制造及使用管理的基础性技术标准。',
    category: 'Safety',
    url: 'http://c.gb688.cn/bzgk/gb/showGb?type=online&hcno=4071465228695000'
  }
];

interface RegulationListProps {
  customRegulations: Regulation[];
  onUpload: (reg: Regulation) => void;
  onSelectDoc: (regId: string) => void;
}

const RegulationList: React.FC<RegulationListProps> = ({ customRegulations, onUpload, onSelectDoc }) => {
  const [filter, setFilter] = useState<'All' | 'EU' | 'CN'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allRegulations = useMemo(() => {
    return [...customRegulations, ...STATIC_REGULATIONS];
  }, [customRegulations]);

  const filteredRegs = useMemo(() => {
    return allRegulations.filter(reg => {
      const matchesRegion = filter === 'All' || reg.region === filter || reg.region === 'Global';
      const matchesSearch = 
        reg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reg.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        reg.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesRegion && matchesSearch;
    });
  }, [filter, searchQuery, allRegulations]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newReg: Regulation = {
        id: `custom-${Date.now()}`,
        code: 'LOCAL-DOC',
        title: file.name,
        region: 'CN',
        description: `用户上传的本地文档 (${(file.size / 1024).toFixed(1)} KB)。点击“智能问答”进行分析。`,
        category: 'Administrative',
        url: URL.createObjectURL(file),
        fileObject: file
      };
      onUpload(newReg);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getFilterLabel = (f: string) => {
    switch(f) {
      case 'All': return '全部';
      case 'EU': return '欧盟 (EU)';
      case 'CN': return '中国 (CN)';
      default: return f;
    }
  };

  const getCategoryLabel = (cat: string) => {
      if (cat === 'Autonomous') return '自动驾驶';
      if (cat === 'Safety') return '车辆安全';
      if (cat === 'Emissions') return '排放标准';
      if (cat === 'Administrative') return '行政文档';
      return cat;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-100">法规数据库</h2>
        
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {/* File Upload Button */}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileUpload} 
            accept=".pdf,.png,.jpg,.jpeg,.txt"
          />
          <Button 
            variant="outline" 
            className="text-sm py-1.5 border-dashed border-slate-600 hover:border-blue-500 hover:text-blue-400"
            onClick={() => fileInputRef.current?.click()}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            上传文档
          </Button>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-700 rounded-lg leading-5 bg-slate-800/50 text-slate-300 placeholder-slate-500 focus:outline-none focus:bg-slate-800 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
              placeholder="搜索法规..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filters */}
          <div className="flex gap-2 p-1 bg-slate-800/50 rounded-lg border border-slate-700/50">
            {['All', 'EU', 'CN'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  filter === f ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                {getFilterLabel(f)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRegs.map(reg => (
          <Card key={reg.id} className="hover:border-blue-500/50 transition-colors group relative flex flex-col h-full">
            <div className="flex justify-between items-start mb-3">
              <Badge 
                text={reg.code} 
                color={reg.category === 'Administrative' ? 'yellow' : reg.region === 'CN' ? 'red' : reg.region === 'EU' ? 'blue' : 'green'} 
              />
              <span className="text-xs text-slate-500 font-mono border border-slate-700 px-1.5 py-0.5 rounded">{reg.region}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-2 group-hover:text-blue-400 transition-colors break-words">{reg.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed flex-1">{reg.description}</p>
            <div className="mt-4 pt-4 border-t border-slate-700/50 flex justify-between items-center">
              <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{getCategoryLabel(reg.category)}</span>
              {reg.fileObject ? (
                <button 
                  onClick={() => onSelectDoc(reg.id)}
                  className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-sm font-medium transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  智能问答
                </button>
              ) : (
                <a 
                  href={reg.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-blue-400 flex items-center gap-1 text-sm font-medium transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  查看文档
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              )}
            </div>
          </Card>
        ))}
        {filteredRegs.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
            <svg className="mx-auto h-12 w-12 text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>未找到匹配的法规。</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegulationList;