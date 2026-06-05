import React, { useEffect, useRef } from 'react';
import { marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';
import { User, Bot, Copy, Check } from 'lucide-react';
import { Message } from '../types';

// 配置 marked
marked.use(markedHighlight({
  langPrefix: 'hljs language-',
  highlight(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  }
}));

interface Props {
  message: Message;
}

const MessageItem: React.FC<Props> = ({ message }) => {
  const [copied, setCopied] = React.useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  useEffect(() => {
    if (contentRef.current && message.role === 'assistant') {
      const codeBlocks = contentRef.current.querySelectorAll('pre code');
      codeBlocks.forEach(block => {
        hljs.highlightElement(block as HTMLElement);
      });
    }
  }, [message.content, message.role]);

  const htmlContent = message.role === 'assistant' 
    ? marked.parse(message.content) 
    : message.content;

  return (
    <div className={`message-item ${message.role}`}>
      <div className="message-avatar">
        {message.role === 'user' ? (
          <div className="avatar user-avatar">
            <User size={20} />
          </div>
        ) : (
          <div className="avatar assistant-avatar">
            <Bot size={20} />
          </div>
        )}
      </div>
      <div className="message-content-wrapper">
        <div className="message-header">
          <span className="message-role">
            {message.role === 'user' ? '你' : 'AI 助手'}
          </span>
          {message.role === 'assistant' && !message.isLoading && (
            <button 
              className="copy-btn" 
              onClick={copyToClipboard}
              title="复制"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          )}
        </div>
        <div 
          ref={contentRef}
          className="message-content"
          dangerouslySetInnerHTML={message.role === 'assistant' ? { __html: htmlContent } : undefined}
        >
          {message.role === 'user' ? message.content : undefined}
        </div>
        {message.isLoading && (
          <div className="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageItem;
