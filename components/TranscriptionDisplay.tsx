
import React from 'react';
import { TranscriptionEntry } from '../types';

interface TranscriptionDisplayProps {
  transcription: TranscriptionEntry[];
  onConfirm: () => void;
  onReset: () => void;
  confirmLabel?: string;
}

const TranscriptionDisplay: React.FC<TranscriptionDisplayProps> = ({ 
  transcription, 
  onConfirm, 
  onReset,
  confirmLabel = "Gerar CIP Oficial"
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Transcrição do Atendimento</h2>
        <button onClick={onReset} className="text-sm text-slate-500 hover:text-red-600 transition-colors">Recomeçar</button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
          {transcription.map((entry, index) => (
            <div key={index} className={`flex flex-col ${entry.speaker === 'Técnico' ? 'items-end' : 'items-start'}`}>
              <span className={`text-[10px] font-bold uppercase mb-1 px-2 py-0.5 rounded ${
                entry.speaker === 'Técnico' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
              }`}>
                {entry.speaker}
              </span>
              <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                entry.speaker === 'Técnico' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-slate-100 text-slate-700 rounded-tl-none border border-slate-200'
              }`}>
                {entry.text}
              </div>
            </div>
          ))}
          {transcription.length === 0 && (
            <p className="text-center text-slate-400 italic py-10">Nenhuma fala identificada.</p>
          )}
        </div>
        
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onConfirm}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md active:scale-95"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TranscriptionDisplay;
