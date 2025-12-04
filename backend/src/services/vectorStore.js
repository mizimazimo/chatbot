import { embeddingModel } from '../config/gemini.js';
import fs from 'fs/promises';
import path from 'path';

class VectorStore {
  constructor() {
    this.documents = [];
    this.embeddings = [];
    this.dimension = 768; // text-embedding-004의 차원
    this.indexPath = 'data/vectors/index.json';
    this.docsPath = 'data/vectors/documents.json';
  }

  // 텍스트를 벡터로 변환
  async embedText(text) {
    try {
      const result = await embeddingModel.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.error('임베딩 생성 오류:', error);
      throw error;
    }
  }

  // 코사인 유사도 계산
  cosineSimilarity(vecA, vecB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  // 문서 추가
  async addDocuments(documents) {
    console.log(`${documents.length}개의 문서를 벡터화하는 중...`);

    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      console.log(`진행 중: ${i + 1}/${documents.length}`);
      
      const embedding = await this.embedText(doc.content);
      this.embeddings.push(embedding);
      this.documents.push(doc);
      
      // API 속도 제한 방지를 위한 지연
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('벡터화 완료!');
  }

  // 유사한 문서 검색
  async search(query, k = 3) {
    if (this.documents.length === 0) {
      console.warn('벡터 인덱스가 비어있습니다.');
      return [];
    }

    const queryEmbedding = await this.embedText(query);
    
    // 모든 문서와의 유사도 계산
    const similarities = this.embeddings.map((embedding, idx) => ({
      index: idx,
      score: this.cosineSimilarity(queryEmbedding, embedding)
    }));
    
    // 유사도 순으로 정렬하고 상위 k개 선택
    similarities.sort((a, b) => b.score - a.score);
    const topK = similarities.slice(0, k);
    
    return topK.map(item => ({
      document: this.documents[item.index],
      score: item.score
    }));
  }

  // 인덱스 저장
  async save() {
    try {
      // 디렉토리 생성
      await fs.mkdir(path.dirname(this.indexPath), { recursive: true });
      
      // 임베딩 저장
      await fs.writeFile(
        this.indexPath,
        JSON.stringify(this.embeddings, null, 2),
        'utf-8'
      );
      
      // 문서 저장
      await fs.writeFile(
        this.docsPath, 
        JSON.stringify(this.documents, null, 2),
        'utf-8'
      );
      
      console.log('벡터 인덱스가 저장되었습니다.');
    } catch (error) {
      console.error('인덱스 저장 오류:', error);
      throw error;
    }
  }

  // 인덱스 로드
  async load() {
    try {
      // 파일 존재 확인
      await fs.access(this.indexPath);
      await fs.access(this.docsPath);

      // 문서 로드
      const docsData = await fs.readFile(this.docsPath, 'utf-8');
      this.documents = JSON.parse(docsData);

      // 임베딩 로드
      const embeddingsData = await fs.readFile(this.indexPath, 'utf-8');
      this.embeddings = JSON.parse(embeddingsData);

      console.log(`${this.documents.length}개의 문서가 로드되었습니다.`);
      return true;
    } catch (error) {
      console.log('저장된 인덱스를 찾을 수 없습니다. 새로 생성해야 합니다.');
      return false;
    }
  }
}

export default VectorStore;



