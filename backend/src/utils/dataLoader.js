import fs from 'fs/promises';
import path from 'path';

class DataLoader {
  constructor(dataDir = 'data/documents') {
    this.dataDir = dataDir;
  }

  // JSON 파일 로드
  async loadJSON(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const data = JSON.parse(content);
      
      // 배열인 경우
      if (Array.isArray(data)) {
        return data.map((item, idx) => ({
          id: item.id || `${path.basename(filePath)}_${idx}`,
          content: item.content || JSON.stringify(item),
          metadata: {
            source: filePath,
            ...item.metadata
          }
        }));
      }
      
      // 단일 객체인 경우
      return [{
        id: data.id || path.basename(filePath),
        content: data.content || JSON.stringify(data),
        metadata: {
          source: filePath,
          ...data.metadata
        }
      }];
    } catch (error) {
      console.error(`JSON 파일 로드 오류 (${filePath}):`, error.message);
      return [];
    }
  }

  // 텍스트 파일 로드
  async loadText(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      
      // 빈 파일 체크
      if (!content.trim()) {
        return [];
      }

      return [{
        id: path.basename(filePath),
        content: content.trim(),
        metadata: {
          source: filePath,
          type: 'text'
        }
      }];
    } catch (error) {
      console.error(`텍스트 파일 로드 오류 (${filePath}):`, error.message);
      return [];
    }
  }

  // 디렉토리의 모든 문서 로드
  async loadAll() {
    try {
      // 디렉토리 존재 확인
      await fs.access(this.dataDir);
    } catch {
      console.log(`데이터 디렉토리가 없습니다: ${this.dataDir}`);
      console.log('디렉토리를 생성합니다...');
      await fs.mkdir(this.dataDir, { recursive: true });
      
      // 샘플 데이터 생성
      await this.createSampleData();
    }

    const files = await fs.readdir(this.dataDir);
    const documents = [];

    console.log(`\n${files.length}개의 파일을 발견했습니다.`);

    for (const file of files) {
      const filePath = path.join(this.dataDir, file);
      const stat = await fs.stat(filePath);

      if (stat.isDirectory()) {
        continue;
      }

      console.log(`로딩 중: ${file}`);

      if (file.endsWith('.json')) {
        const docs = await this.loadJSON(filePath);
        documents.push(...docs);
      } else if (file.endsWith('.txt')) {
        const docs = await this.loadText(filePath);
        documents.push(...docs);
      } else {
        console.log(`  ⚠ 지원하지 않는 파일 형식: ${file}`);
      }
    }

    console.log(`\n총 ${documents.length}개의 문서를 로드했습니다.\n`);
    return documents;
  }

  // 샘플 데이터 생성
  async createSampleData() {
    const sampleData = [
      {
        id: 'sample1',
        content: '인공지능(AI)은 인간의 학습능력, 추론능력, 지각능력을 인공적으로 구현한 컴퓨터 시스템입니다. 머신러닝과 딥러닝 기술의 발전으로 AI는 이미지 인식, 자연어 처리, 음성 인식 등 다양한 분야에서 활용되고 있습니다.',
        metadata: {
          title: 'AI 기초',
          category: '기술'
        }
      },
      {
        id: 'sample2',
        content: 'RAG(Retrieval-Augmented Generation)는 검색 증강 생성 기법으로, 외부 지식 베이스에서 관련 정보를 검색하여 언어 모델의 응답을 향상시키는 방법입니다. 이를 통해 더 정확하고 최신의 정보를 제공할 수 있습니다.',
        metadata: {
          title: 'RAG 설명',
          category: '기술'
        }
      },
      {
        id: 'sample3',
        content: 'Node.js는 Chrome V8 JavaScript 엔진으로 빌드된 JavaScript 런타임입니다. 이벤트 기반, 논블로킹 I/O 모델을 사용하여 가볍고 효율적입니다. 서버 사이드 애플리케이션 개발에 널리 사용됩니다.',
        metadata: {
          title: 'Node.js 소개',
          category: '프로그래밍'
        }
      }
    ];

    const samplePath = path.join(this.dataDir, 'sample_data.json');
    await fs.writeFile(
      samplePath, 
      JSON.stringify(sampleData, null, 2),
      'utf-8'
    );
    
    console.log(`샘플 데이터를 생성했습니다: ${samplePath}`);
  }

  // 문서를 청크로 분할 (긴 문서용)
  chunkDocument(document, chunkSize = 500, overlap = 50) {
    const content = document.content;
    const chunks = [];
    
    if (content.length <= chunkSize) {
      return [document];
    }

    for (let i = 0; i < content.length; i += chunkSize - overlap) {
      const chunk = content.slice(i, i + chunkSize);
      chunks.push({
        id: `${document.id}_chunk_${chunks.length}`,
        content: chunk,
        metadata: {
          ...document.metadata,
          chunkIndex: chunks.length,
          isChunk: true
        }
      });
    }

    return chunks;
  }

  // 모든 문서를 청크로 분할
  chunkDocuments(documents, chunkSize = 500, overlap = 50) {
    const chunkedDocs = [];
    
    for (const doc of documents) {
      const chunks = this.chunkDocument(doc, chunkSize, overlap);
      chunkedDocs.push(...chunks);
    }

    return chunkedDocs;
  }
}

export default DataLoader;



