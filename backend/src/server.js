import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createChatRouter } from './routes/chatRoutes.js';
import RAGService from './services/ragService.js';

// 환경 변수 로드
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS 설정
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173', 'http://localhost:5174'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 요청 로깅 미들웨어
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// RAG 서비스 초기화
const ragService = new RAGService();

// 서버 시작 시 벡터 인덱스 로드 시도
async function initializeServer() {
  try {
    console.log('RAG 서비스 초기화 중...');
    const loaded = await ragService.initialize();
    
    if (loaded) {
      console.log('✓ 벡터 인덱스가 성공적으로 로드되었습니다.');
    } else {
      console.log('⚠ 저장된 벡터 인덱스를 찾을 수 없습니다.');
      console.log('  데이터를 로드하려면 "npm run load-data" 명령을 실행하세요.');
      console.log('  일반 채팅 모드로 작동합니다.');
    }
  } catch (error) {
    console.error('RAG 서비스 초기화 오류:', error);
    console.log('일반 채팅 모드로 작동합니다.');
  }
}

// 라우트 설정
app.use('/api', createChatRouter(ragService));

// 기본 라우트
app.get('/', (req, res) => {
  res.json({ 
    message: 'Chat Pro Backend API',
    version: '1.0.0',
    status: 'running',
    ragEnabled: ragService.initialized
  });
});

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({ 
    error: '요청한 엔드포인트를 찾을 수 없습니다.' 
  });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error('서버 오류:', err);
  res.status(500).json({ 
    error: '서버 오류가 발생했습니다.',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 서버 시작
initializeServer().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚀 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`   http://localhost:${PORT}`);
    console.log(`\n📡 API 엔드포인트:`);
    console.log(`   POST http://localhost:${PORT}/api/chat`);
    console.log(`   GET  http://localhost:${PORT}/api/health`);
    console.log(`   GET  http://localhost:${PORT}/api/stats\n`);
  });
});

export default app;



