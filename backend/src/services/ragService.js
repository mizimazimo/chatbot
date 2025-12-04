import { textModel } from '../config/gemini.js';
import VectorStore from './vectorStore.js';

class RAGService {
  constructor() {
    this.vectorStore = new VectorStore();
    this.initialized = false;
  }

  // RAG 서비스 초기화
  async initialize() {
    const loaded = await this.vectorStore.load();
    this.initialized = loaded;
    return loaded;
  }

  // 벡터 스토어에 문서 추가
  async addDocuments(documents) {
    await this.vectorStore.addDocuments(documents);
    await this.vectorStore.save();
    this.initialized = true;
  }

  // 컨텍스트를 기반으로 프롬프트 생성
  buildPrompt(query, contexts, conversationHistory = []) {
    let prompt = '당신은 제공된 문서를 기반으로 질문에 답변하는 AI 어시스턴트입니다.\n\n';
    
    if (contexts && contexts.length > 0) {
      prompt += '다음은 관련 문서 내용입니다:\n\n';
      contexts.forEach((ctx, idx) => {
        prompt += `[문서 ${idx + 1}]\n${ctx.document.content}\n\n`;
      });
    }

    if (conversationHistory && conversationHistory.length > 0) {
      prompt += '이전 대화 내역:\n';
      conversationHistory.slice(-5).forEach(msg => {
        prompt += `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}\n`;
      });
      prompt += '\n';
    }

    prompt += `사용자 질문: ${query}\n\n`;
    prompt += '위의 문서 내용을 참고하여 질문에 답변해주세요. ';
    prompt += '문서에 관련 정보가 없다면, 그렇다고 말씀해주세요. ';
    prompt += '답변은 친절하고 명확하게 한국어로 작성해주세요.';

    return prompt;
  }

  // RAG 기반 응답 생성
  async generateResponse(query, conversationHistory = []) {
    if (!this.initialized) {
      throw new Error('RAG 서비스가 초기화되지 않았습니다. 먼저 데이터를 로드해주세요.');
    }

    try {
      // 1. 관련 문서 검색
      console.log('관련 문서 검색 중...');
      const relevantDocs = await this.vectorStore.search(query, 3);
      
      // 2. 프롬프트 생성
      const prompt = this.buildPrompt(query, relevantDocs, conversationHistory);
      
      // 3. Gemini로 응답 생성
      console.log('AI 응답 생성 중...');
      const result = await textModel.generateContent(prompt);
      const response = result.response.text();

      // 4. 소스 문서 정보 추출
      const sources = relevantDocs.map(doc => ({
        content: doc.document.content.substring(0, 200) + '...',
        metadata: doc.document.metadata || {},
        score: doc.score
      }));

      return {
        response,
        sources,
        query
      };
    } catch (error) {
      console.error('RAG 응답 생성 오류:', error);
      throw error;
    }
  }

  // 간단한 채팅 (RAG 없이)
  async simpleChat(message, conversationHistory = []) {
    try {
      let prompt = '';
      
      if (conversationHistory && conversationHistory.length > 0) {
        prompt += '이전 대화 내역:\n';
        conversationHistory.slice(-5).forEach(msg => {
          prompt += `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}\n`;
        });
        prompt += '\n';
      }

      prompt += `사용자: ${message}\n\nAI:`;

      const result = await textModel.generateContent(prompt);
      const response = result.response.text();

      return {
        response,
        sources: [],
        query: message
      };
    } catch (error) {
      console.error('채팅 응답 생성 오류:', error);
      throw error;
    }
  }
}

export default RAGService;



