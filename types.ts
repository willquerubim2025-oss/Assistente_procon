
export interface TranscriptionEntry {
  speaker: 'Consumidor' | 'Técnico';
  text: string;
}

export interface ContractOperation {
  id: string;
  banco: string;
  contratoOrigem: string;
  contratoNovo: string;
  operacao: string;
  situacao: 'Ativo' | 'Inativo';
  valorLiberado: string;
  aumentoCet: string;
  aumentoDivida: string;
  desvantagens: string;
  detalhesCompletos: string;
}

export type AppStage = 'home' | 'upload' | 'transcribing' | 'review_transcription' | 'generating_cip' | 'edit_cip' | 'analysis_input' | 'analyzing_response' | 'edit_analysis' | 'consigned_input' | 'analyzing_consigned' | 'edit_consigned' | 'analyzing_flow' | 'contract_flow' | 'consult_upload' | 'transcribing_consult' | 'review_transcription_consult' | 'generating_consult' | 'edit_consult' | 'generating_flow_cip' | 'edit_flow_cip' | 'final';

export interface AppState {
  stage: AppStage;
  audioBlob: Blob | null;
  transcription: TranscriptionEntry[];
  cipDraft: string;
  error: string | null;
}
