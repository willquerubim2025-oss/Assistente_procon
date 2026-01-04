
import React, { useState } from 'react';

interface ResponseAnalyzerProps {
  onAnalyze: (cip: Blob, response: Blob) => void;
  onCancel: () => void;
}

const ResponseAnalyzer: React.FC<ResponseAnalyzerProps> = ({ onAnalyze, onCancel }) => {
  const [cipFile, setCipFile] = useState<File | null>(null);
  const [responseFile, setResponseFile] = useState<File | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cipFile || !responseFile) return;
    onAnalyze(cipFile, responseFile);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (f: File | null) => void) => {
    const file = e.target.files?.[0];
    if (file) setter(file);
  };

  const FileInput = ({ label, file, onChange, id }: { label: string, file: File | null, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, id: string }) => (
    <div className="space-y-3">
      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</label>
      <div className={`relative flex flex-col items-center justify-center h-64 p-6 border-2 border-dashed rounded-2xl transition-all ${file ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
        <input
          type="file"
          id={id}
          onChange={onChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".pdf,.doc,.docx,.txt,image/*"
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
            <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); (document.getElementById(id) as HTMLInputElement).value = ''; if(id === 'cip') setCipFile(null); else setResponseFile(null); }} className="text-xs font-bold text-red-500 hover:text-red-700 underline">Remover</button>
          </div>
        ) : (
          <div className="text-center space-y-3">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto transition-colors group-hover:bg-blue-100">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-700">Anexar Documento</p>
              <p className="text-xs text-slate-400">PDF, Imagem ou Texto</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold text-slate-900">Análise de Resposta</h2>
        <p className="text-slate-500">Anexe os documentos para que a IA confronte as requisições da CIP com a resposta do fornecedor.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FileInput label="Documento CIP Enviada" file={cipFile} onChange={(e) => handleFileChange(e, setCipFile)} id="cip" />
          <FileInput label="Resposta do Fornecedor" file={responseFile} onChange={(e) => handleFileChange(e, setResponseFile)} id="response" />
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
            disabled={!cipFile || !responseFile}
            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-xl hover:shadow-blue-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-3"
          >
            <span>Iniciar Análise Técnica</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResponseAnalyzer;
