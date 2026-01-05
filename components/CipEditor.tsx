
import React, { useState } from 'react';

interface CipEditorProps {
  content: string;
  setContent: (content: string) => void;
  onFinish: () => void;
  onRefine: (suggestion: string) => Promise<void>;
  onShowFlow?: () => void;
  showFlowButton?: boolean;
  isLoading?: boolean;
}

const CipEditor: React.FC<CipEditorProps> = ({ content, setContent, onFinish, onRefine, onShowFlow, showFlowButton, isLoading }) => {
  const [suggestion, setSuggestion] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  const handleRefineClick = async () => {
    if (!suggestion.trim()) return;
    setIsRefining(true);
    await onRefine(suggestion);
    setSuggestion('');
    setIsRefining(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Resultado da Documentação</h2>
          <p className="text-sm text-slate-500">Revise os dados extraídos ou use o assistente de IA para sugerir ajustes.</p>
        </div>
        <div className="flex space-x-2">
            <button 
                onClick={() => window.print()}
                className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
                title="Imprimir"
            >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* Main Editor Area */}
        <div className="md:col-span-2 bg-slate-900 rounded-2xl shadow-xl border border-slate-800 overflow-hidden ring-1 ring-slate-700">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className={`w-full h-[600px] p-8 text-white bg-slate-900 leading-relaxed font-serif focus:outline-none resize-none transition-all placeholder-slate-600 ${isLoading || isRefining ? 'opacity-50 cursor-wait' : 'opacity-100'}`}
            placeholder="Aguardando geração do texto..."
            disabled={isLoading || isRefining}
            spellCheck="false"
          />
        </div>

        {/* Suggestion Sidebar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 flex flex-col h-full md:h-[600px] shadow-sm">
          <div className="flex-1 flex flex-col space-y-2">
            <div className="flex items-center space-x-2 mb-1">
              <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1a1 1 0 10-2 0v1a1 1 0 102 0zm6.364-1.05a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM11 15a1 1 0 10-2 0v1a1 1 0 102 0v-1z" />
              </svg>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assistente de Refino</label>
            </div>
            <textarea
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              placeholder="Descreva o que deseja mudar..."
              className="flex-1 w-full p-3 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none placeholder-slate-400"
              disabled={isLoading || isRefining}
            />
            <button
              onClick={handleRefineClick}
              disabled={!suggestion.trim() || isLoading || isRefining}
              className="w-full py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-sm"
            >
              {isRefining ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processando...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Refinar com IA</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2">
            {showFlowButton && (
                <button
                    onClick={onShowFlow}
                    disabled={isLoading || isRefining}
                    className="w-full px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-bold hover:bg-blue-100 transition-all border border-blue-200 flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                    <span>Fluxo de Contratos</span>
                </button>
            )}
            <button
                onClick={() => {
                    const blob = new Blob([content], { type: 'text/plain' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Documento_PROCON_${new Date().toISOString().slice(0, 10)}.txt`;
                    a.click();
                    window.URL.revokeObjectURL(url);
                }}
                disabled={isLoading || isRefining || !content.trim()}
                className="w-full px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all border border-slate-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Download TXT</span>
            </button>
            <button
                onClick={onFinish}
                disabled={isLoading || isRefining}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-md active:scale-95 flex items-center justify-center space-x-2 disabled:opacity-50"
            >
                <span>Finalizar Documento</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CipEditor;
