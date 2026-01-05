
import React, { useState } from 'react';
import { AppStage, TranscriptionEntry, ContractOperation } from './types';
import * as gemini from './services/geminiService';
import AudioRecorder from './components/AudioRecorder';
import FileUploader from './components/FileUploader';
import TranscriptionDisplay from './components/TranscriptionDisplay';
import CipEditor from './components/CipEditor';
import ResponseAnalyzer from './components/ResponseAnalyzer';
import ConsignedAnalyzerInput from './components/ConsignedAnalyzerInput';
import ContractFlowDisplay from './components/ContractFlowDisplay';

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>('home');
  const [transcription, setTranscription] = useState<TranscriptionEntry[]>([]);
  const [cipDraft, setCipDraft] = useState<string>('');
  const [contractOperations, setContractOperations] = useState<ContractOperation[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAudioInput = async (blob: Blob) => {
    setError(null);
    const isConsultFlow = stage === 'consult_upload';
    setStage(isConsultFlow ? 'transcribing_consult' : 'transcribing');
    setIsProcessing(true);
    try {
      const result = await gemini.transcribeAudio(blob);
      setTranscription(result);
      setStage(isConsultFlow ? 'review_transcription_consult' : 'review_transcription');
    } catch (err: any) {
      setError(err.message || "Erro desconhecido ao transcrever áudio.");
      setStage(isConsultFlow ? 'consult_upload' : 'upload');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateCip = async () => {
    setIsProcessing(true);
    setStage('generating_cip');
    try {
      const draft = await gemini.generateCipFromTranscription(transcription);
      setCipDraft(draft);
      setStage('edit_cip');
    } catch (err: any) {
      console.error("Erro no handleGenerateCip:", err);
      setError(err.message || "Falha ao gerar o documento CIP.");
      setStage('review_transcription');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateConsult = async () => {
    setIsProcessing(true);
    setStage('generating_consult');
    try {
      const draft = await gemini.generateConsultFromTranscription(transcription);
      setCipDraft(draft);
      setStage('edit_consult');
    } catch (err: any) {
      setError("Falha ao gerar o documento de consulta.");
      setStage('review_transcription_consult');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartAnalysis = async (cip: Blob, response: Blob) => {
    setIsProcessing(true);
    setStage('analyzing_response');
    try {
      const analysis = await gemini.analyzeResponseAgainstCip(cip, response);
      setCipDraft(analysis);
      setStage('edit_analysis');
    } catch (err: any) {
      setError("Falha ao analisar a resposta.");
      setStage('analysis_input');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartConsignedAnalysis = async (active: Blob, inactive: Blob) => {
    setIsProcessing(true);
    setStage('analyzing_consigned');
    try {
      const analysis = await gemini.analyzeConsignedContracts(active, inactive);
      setCipDraft(analysis);
      setStage('edit_consigned');
    } catch (err: any) {
      setError("Falha ao analisar os contratos consignados.");
      setStage('consigned_input');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartFlowAnalysis = async () => {
    setIsProcessing(true);
    setStage('analyzing_flow');
    try {
      const ops = await gemini.identifyContractFlows(cipDraft);
      setContractOperations(ops);
      setStage('contract_flow');
    } catch (err: any) {
      setError("Falha ao processar fluxo de contratos.");
      setStage('edit_consigned');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRefineCip = async (suggestion: string) => {
    setError(null);
    try {
      const refined = await gemini.refineCipWithSuggestions(cipDraft, suggestion);
      setCipDraft(refined);
    } catch (err: any) {
      setError("Falha ao refinar o documento com as sugestões.");
    }
  };

  const handleGenerateCipFromFlowDetails = async (operation: ContractOperation) => {
    setIsProcessing(true);
    setStage('generating_flow_cip');
    setError(null);
    try {
      const draft = await gemini.generateCipFromFlowDetails({
        banco: operation.banco,
        operacao: operation.operacao,
        contratoOrigem: operation.contratoOrigem,
        contratoNovo: operation.contratoNovo,
        valorLiberado: operation.valorLiberado,
        aumentoDivida: operation.aumentoDivida,
        aumentoCet: operation.aumentoCet,
        desvantagens: operation.desvantagens,
        detalhesCompletos: operation.detalhesCompletos
      });
      setCipDraft(draft);
      setStage('edit_flow_cip');
    } catch (err: any) {
      console.error("Erro ao gerar CIP a partir dos detalhes:", err);
      setError(err.message || "Falha ao gerar o documento CIP a partir dos detalhes.");
      setStage('contract_flow');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinish = () => {
    setStage('final');
  };

  const reset = () => {
    setStage('home');
    setTranscription([]);
    setCipDraft('');
    setContractOperations([]);
    setError(null);
  };

  return (
    <div className="min-h-screen pb-20 bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={reset}>
            <div className="bg-[#1a365d] p-2 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Assistente Procon</h1>
          </div>
          {stage !== 'home' && (
            <button 
                onClick={reset}
                className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors px-4 py-2 hover:bg-slate-100 rounded-lg"
            >
                Início
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8">
        {/* Progress Stepper */}
        {stage !== 'home' && stage !== 'final' && stage !== 'analysis_input' && stage !== 'analyzing_response' && stage !== 'edit_analysis' && stage !== 'consigned_input' && stage !== 'analyzing_consigned' && stage !== 'edit_consigned' && stage !== 'analyzing_flow' && stage !== 'contract_flow' && (
            <div className="mb-12 flex justify-center">
                <div className="flex items-center space-x-4 max-w-2xl w-full">
                    {[
                        { label: 'Entrada', key: ['upload', 'transcribing', 'consult_upload', 'transcribing_consult'] },
                        { label: 'Transcrição', key: ['review_transcription', 'generating_cip', 'review_transcription_consult', 'generating_consult'] },
                        { label: 'Edição/Resultado', key: ['edit_cip', 'edit_consult'] }
                    ].map((step, idx, arr) => (
                        <React.Fragment key={step.label}>
                            <div className="flex flex-col items-center space-y-2 flex-1">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow-sm ${
                                    step.key.includes(stage) 
                                        ? 'bg-blue-600 text-white scale-110' 
                                        : (arr.findIndex(s => s.key.includes(stage)) > idx ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500')
                                }`}>
                                    {arr.findIndex(s => s.key.includes(stage)) > idx ? '✓' : idx + 1}
                                </div>
                                <span className={`text-[10px] font-bold uppercase tracking-widest ${
                                    step.key.includes(stage) ? 'text-blue-600' : 'text-slate-400'
                                }`}>{step.label}</span>
                            </div>
                            {idx < arr.length - 1 && (
                                <div className={`h-[2px] w-full max-w-[40px] mb-6 ${
                                    arr.findIndex(s => s.key.includes(stage)) > idx ? 'bg-green-500' : 'bg-slate-200'
                                }`}></div>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        )}

        <div className="animate-fade-in">
          {error && (
            <div className="max-w-2xl mx-auto mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm flex items-center space-x-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* HOME STAGE - Presentation Page */}
          {stage === 'home' && (
            <div className="max-w-5xl mx-auto py-12 px-4">
              <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-16">
                <div className="flex-1 text-center md:text-left space-y-6">
                  <h2 className="text-4xl md:text-6xl font-extrabold text-[#1a365d] leading-tight">
                    Documentação Inteligente para o <span className="text-blue-600">PROCON</span>
                  </h2>
                  <p className="text-xl text-slate-600 leading-relaxed max-w-xl">
                    Automatize a criação de CIPs, gere consultas técnicas e audite contratos consignados com inteligência artificial avançada.
                  </p>
                  <div className="pt-4 flex flex-wrap items-center justify-center md:justify-start gap-4">
                    <button
                      onClick={() => setStage('upload')}
                      className="px-8 py-4 bg-green-600 text-white rounded-xl font-bold text-lg hover:bg-green-700 transition-all shadow-xl hover:shadow-green-200 active:scale-95 flex items-center space-x-3"
                    >
                      <span>Gerar Nova CIP</span>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setStage('consult_upload')}
                      className="px-8 py-4 bg-white text-green-600 border-2 border-green-600 rounded-xl font-bold text-lg hover:bg-green-50 transition-all active:scale-95 flex items-center space-x-3"
                    >
                      <span>Gerar Consulta</span>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="relative group">
                    <div className="absolute -inset-4 bg-blue-100 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                    <div className="relative w-72 h-72 md:w-[450px] md:h-[450px] bg-white rounded-full shadow-2xl border-8 border-white overflow-hidden flex items-center justify-center p-4">
                      <img 
                        src="https://api.dicebear.com/7.x/bottts/svg?seed=ProconAssistente&backgroundColor=f8fafc&eyes=eyes12&mouth=mouth01&sides=antenna01" 
                        alt="Robô Assistente Procon" 
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* MENU OPTIONS */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:border-blue-400 transition-all group cursor-pointer" onClick={() => setStage('upload')}>
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Gerar CIP</h3>
                  <p className="text-slate-500 text-sm">Transcreva atendimentos e gere documentos técnicos fundamentados no CDC.</p>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:border-blue-400 transition-all group cursor-pointer" onClick={() => setStage('consult_upload')}>
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Gerar Consulta</h3>
                  <p className="text-slate-500 text-sm">Crie resumos de atendimento com relato, análise e lista de documentos necessários.</p>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:border-blue-400 transition-all group cursor-pointer" onClick={() => setStage('analysis_input')}>
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Analisar Resposta</h3>
                  <p className="text-slate-500 text-sm">Confronte as respostas enviadas por fornecedores com as requisições da CIP.</p>
                </div>

                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 hover:border-blue-400 transition-all group cursor-pointer" onClick={() => setStage('consigned_input')}>
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2m32-2v2m-9-7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Análise de Consignados</h3>
                  <p className="text-slate-500 text-sm">Extraia e audite todos os contratos ativos e inativos do INSS.</p>
                </div>
              </div>
            </div>
          )}

          {(stage === 'upload' || stage === 'consult_upload') && (
            <div className="max-w-2xl mx-auto space-y-8">
              <div className="text-center space-y-2 mb-10">
                <h2 className="text-3xl font-extrabold text-slate-900">
                    {stage === 'consult_upload' ? 'Gerar Consulta Técnica' : 'Iniciar Novo Atendimento'}
                </h2>
                <p className="text-slate-500">Selecione um arquivo de áudio ou grave a conversa agora mesmo.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <AudioRecorder onRecordingComplete={handleAudioInput} />
                <FileUploader onFileSelect={(file) => handleAudioInput(file)} />
              </div>
            </div>
          )}

          {stage === 'analysis_input' && (
            <ResponseAnalyzer 
              onAnalyze={handleStartAnalysis} 
              onCancel={reset} 
            />
          )}

          {stage === 'consigned_input' && (
            <ConsignedAnalyzerInput 
              onAnalyze={handleStartConsignedAnalysis} 
              onCancel={reset} 
            />
          )}

          {(stage === 'transcribing' || stage === 'transcribing_consult') && (
            <div className="max-w-md mx-auto text-center py-20 space-y-6">
              <div className="relative inline-block">
                <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-8 h-8 text-blue-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Transcrevendo Áudio</h3>
                <p className="text-slate-500 mt-2">Nossa IA está separando as falas do consumidor e do técnico.</p>
              </div>
            </div>
          )}

          {stage === 'analyzing_response' && (
            <div className="max-w-md mx-auto text-center py-20 space-y-6">
              <div className="relative inline-block">
                <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-8 h-8 text-blue-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Analisando Resposta</h3>
                <p className="text-slate-500 mt-2">Confrontando os documentos e fundamentando juridicamente...</p>
              </div>
            </div>
          )}

          {stage === 'analyzing_consigned' && (
            <div className="max-w-md mx-auto text-center py-20 space-y-6">
              <div className="relative inline-block">
                <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-8 h-8 text-blue-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                    </svg>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Analisando Contratos</h3>
                <p className="text-slate-500 mt-2">Processando históricos INSS e realizando OCR nos documentos...</p>
              </div>
            </div>
          )}

          {stage === 'analyzing_flow' && (
            <div className="max-w-md mx-auto text-center py-20 space-y-6">
              <div className="relative inline-block">
                <div className="w-24 h-24 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-8 h-8 text-blue-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Mapeando Fluxo</h3>
                <p className="text-slate-500 mt-2">Correlacionando contratos ativos e inativos para identificar refinanciamentos...</p>
              </div>
            </div>
          )}

          {stage === 'contract_flow' && (
            <ContractFlowDisplay 
              operations={contractOperations} 
              onBack={() => setStage('edit_consigned')}
              onGenerateCip={handleGenerateCipFromFlowDetails}
            />
          )}

          {(stage === 'review_transcription' || stage === 'review_transcription_consult') && (
            <TranscriptionDisplay 
              transcription={transcription} 
              onConfirm={stage === 'review_transcription_consult' ? handleGenerateConsult : handleGenerateCip}
              confirmLabel={stage === 'review_transcription_consult' ? "Gerar Consulta" : "Gerar CIP Oficial"}
              onReset={reset}
            />
          )}

          {(stage === 'generating_cip' || stage === 'generating_consult') && (
            <div className="max-w-md mx-auto text-center py-20 space-y-6">
              <div className="relative inline-block">
                <div className="w-24 h-24 border-4 border-blue-100 border-t-green-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-8 h-8 text-green-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                    {stage === 'generating_consult' ? 'Gerando Atendimento Consulta' : 'Gerando CIP Oficial'}
                </h3>
                <p className="text-slate-500 mt-2">Transformando o atendimento em um documento técnico fundamentado.</p>
              </div>
            </div>
          )}

          {(stage === 'edit_cip' || stage === 'edit_analysis' || stage === 'edit_consigned' || stage === 'edit_consult' || stage === 'edit_flow_cip') && (
            <CipEditor 
              content={cipDraft} 
              setContent={setCipDraft} 
              onFinish={handleFinish} 
              onRefine={handleRefineCip}
              onShowFlow={handleStartFlowAnalysis}
              showFlowButton={stage === 'edit_consigned'}
              isLoading={isProcessing}
            />
          )}

          {stage === 'generating_flow_cip' && (
            <div className="max-w-md mx-auto text-center py-20 space-y-6">
              <div className="relative inline-block">
                <div className="w-24 h-24 border-4 border-blue-100 border-t-green-500 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-8 h-8 text-green-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Gerando CIP a partir dos Detalhes</h3>
                <p className="text-slate-500 mt-2">Transformando a análise técnica em um documento CIP fundamentado.</p>
              </div>
            </div>
          )}

          {stage === 'final' && (
            <div className="max-w-2xl mx-auto py-16 text-center">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-3xl font-extrabold text-slate-900">Processamento Finalizado!</h2>
              <p className="text-slate-500 mt-4 mb-10 leading-relaxed text-lg">
                O documento final foi gerado com sucesso e está pronto para ser utilizado no processo administrativo.
              </p>
              <div className="flex justify-center space-x-4">
                <button
                  onClick={reset}
                  className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg active:scale-95"
                >
                  Voltar ao Início
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([cipDraft], { type: 'text/plain' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Documento_PROCON_${new Date().toISOString().slice(0, 10)}.txt`;
                    a.click();
                  }}
                  className="px-8 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all border border-slate-200"
                >
                  Download TXT
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 text-center text-slate-400 text-xs py-8">
        &copy; {new Date().getFullYear()} Assistente Procon. Sistema de suporte técnico especializado.
      </footer>
    </div>
  );
};

export default App;
