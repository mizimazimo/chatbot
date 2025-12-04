import express from 'express';

const router = express.Router();

// RAG 서비스는 server.js에서 주입받습니다
export const createChatRouter = (ragService) => {
  // 채팅 엔드포인트
  router.post('/chat', async (req, res) => {
    try {
      const { message, conversationHistory = [], useRAG = true } = req.body;

      if (!message) {
        return res.status(400).json({ 
          error: '메시지가 필요합니다.' 
        });
      }

      console.log(`\n[요청] ${message}`);

      let result;
      
      if (useRAG && ragService.initialized) {
        // RAG 모드
        result = await ragService.generateResponse(message, conversationHistory);
      } else {
        // 일반 채팅 모드
        result = await ragService.simpleChat(message, conversationHistory);
      }

      console.log(`[응답] ${result.response.substring(0, 100)}...`);

      res.json({
        success: true,
        response: result.response,
        sources: result.sources,
        mode: useRAG && ragService.initialized ? 'rag' : 'chat'
      });

    } catch (error) {
      console.error('채팅 오류:', error);
      res.status(500).json({ 
        error: '응답 생성 중 오류가 발생했습니다.',
        details: error.message 
      });
    }
  });

  // 서버 상태 확인
  router.get('/health', (req, res) => {
    res.json({ 
      status: 'ok',
      ragInitialized: ragService.initialized,
      documentsCount: ragService.vectorStore.documents.length,
      timestamp: new Date().toISOString()
    });
  });

  // 문서 통계
  router.get('/stats', (req, res) => {
    res.json({
      documentsCount: ragService.vectorStore.documents.length,
      ragEnabled: ragService.initialized,
      model: 'gemini-1.5-flash',
      embeddingModel: 'text-embedding-004'
    });
  });

  return router;
};

export default router;



