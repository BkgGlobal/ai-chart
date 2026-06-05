import React, { useRef, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { Message, Conversation } from '../types';
import MessageItem from './MessageItem';
import ChatInput from './ChatInput';

interface Props {
  conversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  isConfigValid: boolean;
  onSendMessage: (content: string) => void;
  onNewChat: () => void;
}

const ChatContainer: React.FC<Props> = ({
  conversation,
  messages,
  isLoading,
  isConfigValid,
  onSendMessage,
  onNewChat,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const renderWelcome = () => (
    <div className="welcome-screen">
      <div className="welcome-icon">
        <Sparkles size={48} />
      </div>
      <h1>AI 对话助手</h1>
      <p>基于 DeepSeek 大模型的智能对话系统</p>
      <div className="welcome-features">
        <div className="feature-card">
          <h3>智能对话</h3>
          <p>流畅自然的对话体验</p>
        </div>
        <div className="feature-card">
          <h3>代码高亮</h3>
          <p>支持多种编程语言</p>
        </div>
        <div className="feature-card">
          <h3>历史记录</h3>
          <p>自动保存对话记录</p>
        </div>
      </div>
      <button className="start-chat-btn" onClick={onNewChat}>
        开始新对话
      </button>
    </div>
  );

  return (
    <main className="chat-container">
      {messages.length === 0 && !conversation ? (
        renderWelcome()
      ) : (
        <>
          <div ref={containerRef} className="messages-container">
            {messages.map(message => (
              <MessageItem key={message.id} message={message} />
            ))}
            <div ref={messagesEndRef} />
          </div>
          <ChatInput
            onSend={onSendMessage}
            isLoading={isLoading}
            disabled={!isConfigValid}
          />
        </>
      )}
    </main>
  );
};

export default ChatContainer;
