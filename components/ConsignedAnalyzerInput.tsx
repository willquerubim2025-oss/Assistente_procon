
import React, { useState } from 'react';

interface ConsignedAnalyzerInputProps {
  onAnalyze: (active: Blob, inactive: Blob) => void;
  onCancel: () => void;
}

const ConsignedAnalyzerInput: React.FC<ConsignedAnalyzerInputProps> = ({ onAnalyze, onCancel }) => {
  const [activeFile, setActiveFile] = useState<File | null>(null);
  const [inactiveFile, setInactiveFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFile || !inactiveFile) return;
    onAnalyze(activeFile, inactiveFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (f: File | null) => void) => {
    const file = e.target.files?.[0];
    if (file) setter(file);
  };

  const FileInput = ({ label, file, onChange, id, sublabel }: { label: string, file: File | null, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, id: string, sublabel: string }) => (
    <div className="space-y-3">
      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
      <div className={`relative flex flex-col items-center justify-center h-64 p-6 border-2 border-dashed rounded-2xl transition-all ${file ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
        <input
          type="file"
          id={id}
          onChange={onChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".pdf,.png,.jpg,.jpeg,.tiff"
        />
        {file ? (
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); (document.getElementById(id) as HTMLInputElement).value = ''; if(id === 'active') setActiveFile(null); else setInactiveFile(null); }} className="text-xs font-bold text-red-500 hover:text-red-700 underline">Remover</button>
          </div>
        ) : (
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto transition-colors group-hover:bg-blue-100">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-700">{sublabel}</p>
              <p className="text-xs text-slate-400">PDF ou Imagem (Scans 400 DPI)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900">Análise de Contratos Consignados</h2>
        <p className="text-slate-500">Anexe os históricos do INSS para extrair e analisar detalhes de todos os empréstimos ativos e inativos.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FileInput 
            label="Histórico INSS: Ativos" 
            sublabel="Anexar Consignados Ativos"
            file={activeFile} 
            onChange={(e) => handleFileChange(e, setActiveFile)} 
            id="active" 
          />
          <FileInput 
            label="Histórico INSS: Inativos" 
            sublabel="Anexar Consignados Inativos"
            file={inactiveFile} 
            onChange={(e) => handleFileChange(e, setInactiveFile)} 
            id="inactive" 
          />
        </div>

        <div className="flex justify-end space-x-4 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-all"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={!activeFile || !inactiveFile}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-xl hover:shadow-blue-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3"
          >
            <span>Iniciar Análise de Contratos</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m32-2v2m-9-7a4 4 0 11-8 0 4 4 0 018 0zM15 7a3 3 0 11-6 0 3 3 0 016 0zm6 5v2a3 3 0 00-3 3v1m-9-4v4m5-2h.01" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ConsignedAnalyzerInput;
