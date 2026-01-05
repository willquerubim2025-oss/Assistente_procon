
import React, { useState } from 'react';
import { ContractOperation } from '../types';

interface ContractFlowDisplayProps {
  operations: ContractOperation[];
  onBack: () => void;
  onGenerateCip: (operation: ContractOperation) => void;
}

const ContractFlowDisplay: React.FC<ContractFlowDisplayProps> = ({ operations, onBack, onGenerateCip }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedOp = operations.find(op => op.id === selectedId);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold text-slate-900">Fluxo e Genealogia de Contratos</h2>
          <p className="text-slate-500">Mapeamento da sucessão de operações, relacionando origens e identificando vícios persistentes.</p>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded-lg transition-all border border-slate-200"
        >
          Voltar para Análise
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {operations.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 shadow-sm">
            <p className="text-slate-400 italic">Nenhum fluxo de sucessão de contratos pôde ser identificado automaticamente.</p>
          </div>
        ) : (
          operations.map((op) => (
            <div key={op.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 flex-1">
                <div className="flex items-center space-x-3 mb-1">
                  <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wider">{op.operacao}</span>
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-tighter ${
                    op.situacao === 'Ativo' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-slate-100 text-slate-500 border border-slate-200'
                  }`}>
                    {op.situacao}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-800">{op.banco}</h3>
                <div className="text-sm text-slate-500 flex flex-wrap gap-x-6 gap-y-1">
                  <span><strong>Anterior:</strong> {op.contratoOrigem}</span>
                  <span><strong>Novo:</strong> {op.contratoNovo}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:px-6 border-l-0 md:border-l border-slate-100">
                <div className="text-center md:text-left">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Liberação</p>
                    <p className="text-sm font-bold text-green-600">{op.valorLiberado}</p>
                </div>
                <div className="text-center md:text-left">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Dívida Total</p>
                    <p className="text-sm font-bold text-red-600">+{op.aumentoDivida}</p>
                </div>
                <div className="text-center md:text-left hidden md:block">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Variação CET</p>
                    <p className="text-sm font-bold text-slate-700">{op.aumentoCet}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedId(op.id)}
                className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all text-sm shadow-sm"
              >
                Detalhes
              </button>
            </div>
          ))
        )}
      </div>

      {/* Modal Detalhes */}
      {selectedOp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-in">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="text-xl font-bold text-slate-900">{selectedOp.operacao} - {selectedOp.banco}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    selectedOp.situacao === 'Ativo' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {selectedOp.situacao}
                  </span>
                </div>
                <p className="text-xs text-slate-500">Fluxo: {selectedOp.contratoOrigem} → {selectedOp.contratoNovo}</p>
              </div>
              <button 
                onClick={() => setSelectedId(null)}
                className="p-2 hover:bg-slate-200 rounded-full text-slate-400"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                  <p className="text-xs font-bold text-blue-600 uppercase mb-2">Resumo Econômico</p>
                  <ul className="space-y-2 text-sm text-slate-700">
                    <li className="flex justify-between"><span>Valor Liberado:</span> <span className="font-bold">{selectedOp.valorLiberado}</span></li>
                    <li className="flex justify-between"><span>Aumento da Dívida:</span> <span className="font-bold text-red-600">{selectedOp.aumentoDivida}</span></li>
                    <li className="flex justify-between"><span>Variação de CET:</span> <span className="font-bold">{selectedOp.aumentoCet}</span></li>
                  </ul>
                </div>
                <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
                  <p className="text-xs font-bold text-red-600 uppercase mb-2">Desvantagens e Vícios Sucessivos</p>
                  <p className="text-sm text-slate-700 leading-relaxed">{selectedOp.desvantagens}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-widest border-b pb-2">Análise Técnica da Sucessão Contratual</h4>
                <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedOp.detalhesCompletos}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end space-x-4">
              <button
                onClick={() => {
                  if (selectedOp) {
                    onGenerateCip(selectedOp);
                    setSelectedId(null);
                  }
                }}
                className="px-8 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-all shadow-md flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Texto CIP</span>
              </button>
              <button
                onClick={() => setSelectedId(null)}
                className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractFlowDisplay;
