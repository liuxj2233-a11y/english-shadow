
import React from 'react';
import { SentenceSegment } from '../types';

interface SentenceListProps {
  segments: SentenceSegment[];
  currentIndex: number;
  onSelect: (index: number) => void;
}

const SentenceList: React.FC<SentenceListProps> = ({ segments, currentIndex, onSelect }) => {
  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-lg font-bold text-slate-800">Sentence List</h2>
        <p className="text-xs text-slate-500">{segments.length} segments identified</p>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {segments.map((segment, index) => (
          <button
            key={segment.id}
            onClick={() => onSelect(index)}
            className={`w-full text-left p-4 transition-all border-b border-slate-50 hover:bg-indigo-50/30 group ${
              index === currentIndex 
              ? 'bg-indigo-50 border-l-4 border-l-indigo-600' 
              : 'border-l-4 border-l-transparent'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className={`text-[10px] font-bold mt-1 px-1.5 py-0.5 rounded ${
                index === currentIndex ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
              }`}>
                {index + 1}
              </span>
              <div className="flex-1">
                <p className={`text-sm leading-relaxed ${
                  index === currentIndex ? 'text-indigo-900 font-medium' : 'text-slate-600'
                }`}>
                  {segment.text}
                </p>
                <p className="text-[10px] text-slate-400 mt-1 font-mono">
                  {segment.startTime.toFixed(2)}s — {segment.endTime.toFixed(2)}s
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SentenceList;
