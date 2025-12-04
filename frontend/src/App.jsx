import './App.css'
import { useState } from 'react'
import Header from './components/Header'
import ChatMessages from './components/ChatMessages'
import ChatInput from './components/ChatInput'

function App() {

  // 모든 대화 내용을 저장하는 상태
  // 객체 형태로 저장 (type, content, time)
  const [messages, setMessages] = useState([
    {
      type : 'bot',
      content : '안녕하세요! 무엇을 도와드릴까요? 😊',
      time : new Date().toLocaleTimeString()
    }
  ])

  // 입력대기 상태 저장
  const [isTyping, setIsTyping] = useState(false);

  // 메세지 전송 함수
  const handleSendMessage = async (text) => {
    // 1. 새 메세지 객체 생성
    const newMessage = {
      type : 'user',
      content : text,
      time : new Date().toLocaleTimeString('ko-KR', {hour : '2-digit', minute : '2-digit'})
    }
    // 2. 새 메세지를 기존 메세지 배열에 추가
    setMessages([...messages, newMessage])

    // 로딩 시작
    setIsTyping(true); 

    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: text })
      })
  
      const data = await response.json()

      console.log('data:', data);
  
      const botMessage = {
        type: 'bot',
        content: data.response,
        time: new Date().toLocaleTimeString('ko-KR', {hour: '2-digit', minute: '2-digit'})
      }
      
      setMessages(prev => [...prev, botMessage])
  
    } catch (error) {
      console.error('API 호출 실패:', error)
    } finally {
      setIsTyping(false) // 로딩 종료
    }
  }

  return (
    <>
    <div className="chat-container">
      <Header /> {/* 헤더 */}
      <ChatMessages messages={messages} isLoading={isTyping} />  {/* 채팅메세지 : 메세지 배열을 전달 */}
      <ChatInput onSendMessage={handleSendMessage}/> {/* 채팅입력 : 새 메세지를 전달하는 함수를 전달 */}
    </div>
    </>
  )
}

export default App
