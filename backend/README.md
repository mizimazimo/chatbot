# Chat Pro Backend - RAG Chatbot

Node.js + Gemini 기반 RAG (Retrieval-Augmented Generation) 챗봇 백엔드

## 기술 스택

- **LLM**: Google Gemini 1.5 Flash
- **임베딩**: text-embedding-004 (768차원)
- **벡터 검색**: 순수 JavaScript 코사인 유사도
- **백엔드**: Express.js

## 설치 방법

```bash
npm install
```

> **참고**: 순수 JavaScript로 구현되어 C++ 빌드 도구가 필요 없습니다!

## 환경 변수 설정

`.env` 파일을 생성하고 다음 내용을 추가하세요:

```
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

## 데이터 준비

1. `data/documents/` 폴더에 텍스트 파일(.txt) 또는 JSON 파일을 추가하세요
2. 데이터를 벡터화하여 로드:

```bash
npm run load-data
```

## 서버 실행

```bash
# 개발 모드
npm run dev

# 프로덕션 모드
npm start
```

## API 엔드포인트

### POST /api/chat
채팅 메시지를 보내고 AI 응답을 받습니다.

**Request Body:**
```json
{
  "message": "질문 내용",
  "conversationHistory": []
}
```

**Response:**
```json
{
  "response": "AI 응답",
  "sources": ["관련 문서 1", "관련 문서 2"]
}
```

### GET /api/health
서버 상태 확인

## 데이터 형식

`data/documents/` 폴더에 다음 형식의 파일을 추가할 수 있습니다:

### JSON 형식
```json
[
  {
    "id": "doc1",
    "content": "문서 내용",
    "metadata": {
      "title": "문서 제목",
      "category": "카테고리"
    }
  }
]
```

### 텍스트 형식
일반 텍스트 파일(.txt)도 지원합니다.



