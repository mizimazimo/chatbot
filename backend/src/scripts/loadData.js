import DataLoader from '../utils/dataLoader.js';
import RAGService from '../services/ragService.js';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
  console.log('='.repeat(50));
  console.log('데이터 로딩 및 벡터화 스크립트');
  console.log('='.repeat(50));
  console.log('');

  try {
    // 1. 데이터 로더 초기화
    const dataLoader = new DataLoader('data/documents');
    
    // 2. 문서 로드
    console.log('📂 문서 로딩 중...');
    const documents = await dataLoader.loadAll();

    if (documents.length === 0) {
      console.log('⚠ 로드할 문서가 없습니다.');
      console.log('data/documents/ 폴더에 .txt 또는 .json 파일을 추가해주세요.');
      process.exit(1);
    }

    // 3. 긴 문서를 청크로 분할 (선택사항)
    console.log('📝 문서 전처리 중...');
    const chunkedDocs = dataLoader.chunkDocuments(documents, 500, 50);
    console.log(`   ${documents.length}개 문서 → ${chunkedDocs.length}개 청크`);

    // 4. RAG 서비스 초기화
    console.log('\n🤖 RAG 서비스 초기화 중...');
    const ragService = new RAGService();

    // 5. 벡터화 및 인덱싱
    console.log('\n🔄 벡터화 진행 중...');
    console.log('   (시간이 걸릴 수 있습니다...)');
    await ragService.addDocuments(chunkedDocs);

    console.log('\n✅ 완료!');
    console.log(`   총 ${chunkedDocs.length}개의 문서가 벡터화되어 저장되었습니다.`);
    console.log('\n이제 "npm run dev" 또는 "npm start"로 서버를 시작할 수 있습니다.');
    console.log('='.repeat(50));

  } catch (error) {
    console.error('\n❌ 오류 발생:', error.message);
    console.error(error);
    process.exit(1);
  }
}

main();



