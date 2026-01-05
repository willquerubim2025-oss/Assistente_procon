
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { TranscriptionEntry, ContractOperation } from "../types";

// Note: API_KEY is handled by the environment as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const transcribeAudio = async (audioBlob: Blob): Promise<TranscriptionEntry[]> => {
  const base64Audio = await blobToBase64(audioBlob);
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: audioBlob.type,
              data: base64Audio
            }
          },
          {
            text: "Transcreva este áudio separando as falas entre 'Consumidor' e 'Técnico'. Retorne no formato JSON como um array de objetos com as chaves 'speaker' e 'text'. Seja preciso e fiel ao áudio."
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            speaker: { 
              type: Type.STRING, 
              enum: ['Consumidor', 'Técnico'] 
            },
            text: { type: Type.STRING }
          },
          required: ["speaker", "text"]
        }
      }
    }
  });

  try {
    const data = JSON.parse(response.text || '[]');
    return data;
  } catch (e) {
    console.error("Failed to parse transcription JSON", e);
    throw new Error("Falha ao processar transcrição.");
  }
};

export const generateCipFromTranscription = async (transcription: TranscriptionEntry[]): Promise<string> => {
  const transcriptionText = transcription
    .map(t => `${t.speaker}: ${t.text}`)
    .join('\n');

  const prompt = `
    Com base na seguinte transcrição de um atendimento no PROCON, gere o corpo técnico de uma Carta de Informação Preliminar (CIP).
    
    REGRAS CRÍTICAS:
    1. NÃO inclua cabeçalhos de identificação de dados pessoal (Nome, CPF, RG, Endereço).
    2. NÃO inclua espaços em branco para preenchimento de dados do consumidor.
    3. FOCO TOTAL na descrição dos fatos, análise técnica e fundamentação jurídica.
    4. LINGUAGEM: Use um tom formal e profissional, porém CLARO E ACESSÍVEL. Evite juridiquês excessivo ou termos técnicos desnecessariamente complexos. O objetivo é que o fornecedor e o consumidor entendam perfeitamente os pontos levantados.
    
    A estrutura deve ser:
    - DESCRIÇÃO DOS FATOS: Um relato objetivo do ocorrido.
    - ANÁLISE TÉCNICA E FUNDAMENTAÇÃO JURÍDICA: Avaliação baseada no CDC de forma direta.
    - REQUERIMENTOS: O que se espera para resolver o conflito.
    
    Transcrição do atendimento:
    ${transcriptionText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ],
      config: {
        temperature: 0.7,
      }
    });

    if (!response || !response.text) {
      console.error("Resposta inválida da API:", response);
      throw new Error("A resposta da API não contém texto.");
    }

    return response.text;
  } catch (error: any) {
    console.error("Erro ao gerar CIP:", error);
    console.error("Detalhes do erro:", {
      message: error.message,
      stack: error.stack,
      response: error.response,
      status: error.status,
      code: error.code
    });
    throw new Error(error.message || "Falha ao gerar o documento CIP.");
  }
};

export const generateConsultFromTranscription = async (transcription: TranscriptionEntry[]): Promise<string> => {
  const transcriptionText = transcription
    .map(t => `${t.speaker}: ${t.text}`)
    .join('\n');

  const prompt = `
    Com base na seguinte transcrição de um atendimento no PROCON, gere um "Texto de Atendimento Consulta".
    
    O documento deve conter obrigatoriamente as seguintes seções:
    1. RELATO DO CONSUMIDOR: Resumo fiel e objetivo das reclamações e fatos narrados pelo consumidor.
    2. ANÁLISE TÉCNICA: Avaliação profissional da situação apresentada.
    3. FUNDAMENTAÇÃO: Dispositivos legais (principalmente CDC) que amparam o direito do consumidor no caso.
    4. DOCUMENTOS NECESSÁRIOS PARA REGISTRAR CIP: Lista clara e exaustiva de documentos que o consumidor deve providenciar para que uma CIP possa ser formalizada.
    
    LINGUAGEM: Use um tom formal, profissional, claro e acessível.
    
    Transcrição do atendimento:
    ${transcriptionText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ],
      config: {
        temperature: 0.7,
      }
    });

    return response.text || "Erro ao gerar a consulta.";
  } catch (error: any) {
    console.error("Erro ao gerar consulta:", error);
    throw new Error(error.message || "Falha ao gerar o documento de consulta.");
  }
};

export const analyzeResponseAgainstCip = async (cipFile: Blob, supplierResponseFile: Blob): Promise<string> => {
  const cipBase64 = await blobToBase64(cipFile);
  const responseBase64 = await blobToBase64(supplierResponseFile);

  const promptText = `
    Você é um analista técnico do PROCON especializado em confrontar respostas de fornecedores.
    
    DOCUMENTO 1 (Anexo): Carta de Informação Preliminar (CIP) enviada.
    DOCUMENTO 2 (Anexo): Resposta recebida do fornecedor.
    
    OBJETIVO:
    Realize uma análise técnica detalhada confrontando os dois documentos em anexo.
    1. Verifique se o fornecedor atendeu a cada uma das requisições feitas na CIP.
    2. Identifique pontos de omissão, contradição ou recusa injustificada.
    3. Fundamente juridicamente a análise com base no Código de Defesa do Consumidor (CDC).
    4. Use linguagem formal, clara e acessível (sem juridiquês excessivo).
    
    ESTRUTURA DA ANÁLISE:
    - CONFRONTO DAS REQUISIÇÕES: Liste o que foi pedido vs o que foi respondido.
    - PARECER TÉCNICO: Conclusão sobre a solução ou manutenção do conflito.
    - FUNDAMENTAÇÃO LEGAL: Dispositivos do CDC aplicáveis ao caso.
    - CONCLUSÃO/PRÓXIMOS PASSOS: Recomendação para o consumidor ou continuidade do processo.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { inlineData: { data: cipBase64, mimeType: cipFile.type } },
          { inlineData: { data: responseBase64, mimeType: supplierResponseFile.type } },
          { text: promptText }
        ]
      }
    ],
    config: {
      temperature: 0.7,
    }
  });

  return response.text || "Erro ao realizar a análise.";
};

export const analyzeConsignedContracts = async (activeFile: Blob, inactiveFile: Blob): Promise<string> => {
  const activeBase64 = await blobToBase64(activeFile);
  const inactiveBase64 = await blobToBase64(inactiveFile);

  const promptText = `
    Você é um especialista técnico do PROCON em análise minuciosa de extratos de empréstimos consignados do INSS.
    
    DOCUMENTO 1 (Anexo): Histórico INSS de consignados ATIVOS.
    DOCUMENTO 2 (Anexo): Histórico INSS de consignados INATIVOS.
    
    Sua tarefa é realizar uma extração EXAUSTIVA e COMPLETA de todos os contratos presentes nos documentos digitalizados (400 DPI). NÃO resuma, NÃO use amostras. Liste CADA contrato individualmente.
    
    REGRAS DE FORMATAÇÃO OBRIGATÓRIAS PARA CADA CONTRATO:
    1. Cada contrato deve ser um bloco de texto isolado.
    2. O bloco DEVE iniciar obrigatoriamente com o nome do Banco/Instituição Financeira em negrito ou destaque.
    3. Liste TODOS os dados extraídos, um por linha, com títulos claros para cada dado (ex: "Data de Inclusão:", "CET:", "Valor da Parcela:", "Data de Exclusão:", etc.).
    4. Apresente os dados em sua completude, exatamente como constam no extrato.
    
    ESTRUTURA DA RESPOSTA:
    
    --- CONTRATOS ATIVOS ---
    [Repita a regra de formatação para cada contrato ativo encontrado]
    
    --- CONTRATOS INATIVOS ---
    [Repita a regra de formatação para cada contrato inativo encontrado]
    
    --- ANÁLISE TÉCNICA E FUNDAMENTAÇÃO CDC ---
    Apresente uma análise técnica baseada no Código de Defesa do Consumidor (CDC) sobre possíveis irregularidades (juros abusivos, falta de transparência, margem indevida, etc.) detectadas no conjunto dos dados extraídos.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { inlineData: { data: activeBase64, mimeType: activeFile.type } },
          { inlineData: { data: inactiveBase64, mimeType: inactiveFile.type } },
          { text: promptText }
        ]
      }
    ],
    config: {
      temperature: 0.1,
    }
  });

  return response.text || "Erro ao realizar a análise dos contratos.";
};

export const identifyContractFlows = async (analysisText: string): Promise<ContractOperation[]> => {
  const prompt = `
    Como especialista técnico do PROCON, analise a genealogia dos contratos consignados abaixo.
    Seu objetivo é mapear o fluxo completo de operações (Refinanciamento, Portabilidade ou Renovação).
    
    REGRAS DE ANÁLISE AMPLIADA:
    1. Relacione contratos ATIVOS com seus respectivos INATIVOS de origem.
    2. Analise também a origem dos contratos INATIVOS mais recentes, verificando se eles descendem de outros contratos inativos ainda mais antigos.
    3. Identifique se os mesmos vícios (ex: CET elevado, juros abusivos, aumento de prazo sem liberação proporcional de valor) se repetem ao longo de toda a cadeia de sucessão de contratos.
    4. Para cada elo da cadeia identificado, gere uma entrada.
    
    Retorne um array JSON com objetos seguindo este formato:
    - id: string única
    - banco: nome da instituição
    - contratoOrigem: número do contrato anterior
    - contratoNovo: número do contrato resultante
    - operacao: "Refinanciamento", "Portabilidade" ou "Renovação"
    - situacao: "Ativo" (se o contrato resultante ainda estiver vigente) ou "Inativo" (se já foi substituído por outro)
    - valorLiberado: valor que foi ou deveria ser liberado
    - aumentoCet: percentual de variação do CET entre os contratos
    - aumentoDivida: quanto a dívida total cresceu em reais
    - desvantagens: resumo das desvantagens e vícios recorrentes identificados
    - detalhesCompletos: texto explicativo detalhado comparando as condições, destacando a perpetuação de vícios se houver, fundamentado no CDC.

    Retorne apenas o array JSON.
    
    DADOS PARA ANÁLISE:
    ${analysisText}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              banco: { type: Type.STRING },
              contratoOrigem: { type: Type.STRING },
              contratoNovo: { type: Type.STRING },
              operacao: { type: Type.STRING },
              situacao: { type: Type.STRING, enum: ['Ativo', 'Inativo'] },
              valorLiberado: { type: Type.STRING },
              aumentoCet: { type: Type.STRING },
              aumentoDivida: { type: Type.STRING },
              desvantagens: { type: Type.STRING },
              detalhesCompletos: { type: Type.STRING }
            },
            required: ["id", "banco", "contratoOrigem", "contratoNovo", "operacao", "situacao", "valorLiberado", "aumentoCet", "aumentoDivida", "desvantagens", "detalhesCompletos"]
          }
        }
      }
    });

    return JSON.parse(response.text || '[]');
  } catch (e: any) {
    console.error("Failed to parse flow analysis JSON", e);
    throw new Error(e.message || "Falha ao identificar fluxo de contratos.");
  }
};

export const generateCipFromFlowDetails = async (operationDetails: {
  banco: string;
  operacao: string;
  contratoOrigem: string;
  contratoNovo: string;
  valorLiberado: string;
  aumentoDivida: string;
  aumentoCet: string;
  desvantagens: string;
  detalhesCompletos: string;
}): Promise<string> => {
  const prompt = `
    Com base na seguinte análise técnica de sucessão contratual, gere o corpo técnico de uma Carta de Informação Preliminar (CIP).
    
    REGRAS CRÍTICAS:
    1. NÃO inclua cabeçalhos de identificação de dados pessoal (Nome, CPF, RG, Endereço).
    2. NÃO inclua espaços em branco para preenchimento de dados do consumidor.
    3. FOCO TOTAL na descrição dos fatos, análise técnica e fundamentação jurídica.
    4. LINGUAGEM: Use um tom formal e profissional, porém CLARO E ACESSÍVEL. Evite juridiquês excessivo ou termos técnicos desnecessariamente complexos. O objetivo é que o fornecedor e o consumidor entendam perfeitamente os pontos levantados.
    
    A estrutura deve ser:
    - DESCRIÇÃO DOS FATOS: Um relato objetivo do ocorrido, incluindo informações sobre a operação contratual analisada.
    - ANÁLISE TÉCNICA E FUNDAMENTAÇÃO JURÍDICA: Avaliação baseada no CDC de forma direta, destacando os vícios e irregularidades identificados.
    - REQUERIMENTOS: O que se espera para resolver o conflito, incluindo revisão dos contratos e adequação às normas de proteção ao consumidor.
    
    DADOS DA OPERAÇÃO CONTRATUAL:
    Banco/Instituição: ${operationDetails.banco}
    Tipo de Operação: ${operationDetails.operacao}
    Contrato de Origem: ${operationDetails.contratoOrigem}
    Contrato Novo: ${operationDetails.contratoNovo}
    Valor Liberado: ${operationDetails.valorLiberado}
    Aumento da Dívida: ${operationDetails.aumentoDivida}
    Variação de CET: ${operationDetails.aumentoCet}
    
    DESVANTAGENS E VÍCIOS IDENTIFICADOS:
    ${operationDetails.desvantagens}
    
    ANÁLISE TÉCNICA COMPLETA:
    ${operationDetails.detalhesCompletos}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ],
      config: {
        temperature: 0.7,
      }
    });

    if (!response || !response.text) {
      console.error("Resposta inválida da API:", response);
      throw new Error("A resposta da API não contém texto.");
    }

    return response.text;
  } catch (error: any) {
    console.error("Erro ao gerar CIP a partir dos detalhes:", error);
    throw new Error(error.message || "Falha ao gerar o documento CIP a partir dos detalhes.");
  }
};

export const refineCipWithSuggestions = async (currentCip: string, suggestions: string): Promise<string> => {
  const prompt = `
    Você é um assistente especializado em documentos do PROCON. 
    Receba o documento abaixo e altere-o seguindo estritamente as sugestões de melhoria fornecidas pelo técnico.
    Mantenha o tom formal, mas claro e acessível, sem juridiquês excessivo.
    
    DOCUMENTO ATUAL:
    ${currentCip}
    
    SUGESTÕES DO TÉCNICO:
    ${suggestions}
    
    Retorne apenas o texto atualizado.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt }
          ]
        }
      ],
      config: {
        temperature: 0.7,
      }
    });

    return response.text || currentCip;
  } catch (error: any) {
    console.error("Erro ao refinar CIP:", error);
    throw new Error(error.message || "Falha ao refinar o documento com as sugestões.");
  }
};
