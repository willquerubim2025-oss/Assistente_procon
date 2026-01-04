
import React from 'react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'audio/mpeg' && !file.name.endsWith('.mp3')) {
        alert("Por favor, selecione um arquivo MP3.");
        return;
      }
      onFileSelect(file);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4 p-6 border-2 border-dashed border-slate-200 rounded-xl bg-white hover:border-blue-400 transition-colors cursor-pointer relative">
      <input
        type="file"
        accept=".mp3,audio/mpeg"
        onChange={handleChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Upload de Arquivo</div>
      <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <div className="text-center">
        <p className="text-sm font-medium text-slate-700">Arraste seu arquivo MP3 ou clique aqui</p>
        <p className="text-xs text-slate-400 mt-1">Formatos aceitos: .mp3</p>
      </div>
    </div>
  );
};

export default FileUploader;
