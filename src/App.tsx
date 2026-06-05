import { useState, useEffect, useCallback } from 'react';
import { Message, Conversation, ProviderType } from './types';
import { setConfig as setDeepSeekConfig, getConfig as getDeepSeekConfig, streamChat as deepseekStreamChat } from './services/deepseek';
import { setConfig as setGeminiConfig, getConfig as getGeminiConfig, streamChat as geminiStreamChat } from './services/gemini';
import { loadConversations, saveConversations, generateId, loadConfig, saveConfig } from './utils/storage';
import Sidebar from './components/Sidebar';
import ChatContainer from './components/ChatContainer';
import SettingsModal from './components/SettingsModal';
import TestContentDisplay from './components/TestContentDisplay';
import './styles/index.css';

function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConvId, setCurrentConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isConfigValid, setIsConfigValid] = useState(false);
  const [provider, setProvider] = useState<ProviderType>('deepseek');

  // 初始化
  useEffect(() => {
    const saved = loadConversations();
    setConversations(saved);

    const appConfig = loadConfig();
    if (appConfig) {
      setProvider(appConfig.provider);
      setDeepSeekConfig(appConfig.deepseek);
      setGeminiConfig(appConfig.gemini);
      const activeConfig = appConfig.provider === 'deepseek' ? appConfig.deepseek : appConfig.gemini;
      setIsConfigValid(!!activeConfig.apiKey);
    } else {
      const dsConfig = getDeepSeekConfig();
      setIsConfigValid(!!dsConfig.apiKey);
    }

    // 如果有历史对话，打开最后一个
    if (saved.length > 0) {
      const lastConv = saved[saved.length - 1];
      setCurrentConvId(lastConv.id);
      setMessages(lastConv.messages);
    }
  }, []);

  // 保存对话
  useEffect(() => {
    if (conversations.length > 0) {
      saveConversations(conversations);
    }
  }, [conversations]);

  const createNewConversation = useCallback(() => {
    const newConv: Conversation = {
      id: generateId(),
      title: '新对话',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setConversations(prev => [...prev, newConv]);
    setCurrentConvId(newConv.id);
    setMessages([]);
  }, []);

  const selectConversation = useCallback((id: string) => {
    const conv = conversations.find(c => c.id === id);
    if (conv) {
      setCurrentConvId(id);
      setMessages(conv.messages);
    }
  }, [conversations]);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => {
      const filtered = prev.filter(c => c.id !== id);
      if (currentConvId === id) {
        setCurrentConvId(null);
        setMessages([]);
      }
      return filtered;
    });
  }, [currentConvId]);

  const updateConversationTitle = useCallback((convId: string, title: string) => {
    setConversations(prev => prev.map(c => 
      c.id === convId ? { ...c, title: title.slice(0, 20) } : c
    ));
  }, []);

  const updateCurrentConversation = useCallback((newMessages: Message[]) => {
    if (!currentConvId) return;
    
    setConversations(prev => prev.map(c => 
      c.id === currentConvId 
        ? { ...c, messages: newMessages, updatedAt: Date.now() }
        : c
    ));
  }, [currentConvId]);

  const sendMessage = useCallback(async (content: string) => {
    if (!isConfigValid) {
      setIsSettingsOpen(true);
      return;
    }

    // 确保有当前对话
    let convId = currentConvId;
    if (!convId) {
      const newConv: Conversation = {
        id: generateId(),
        title: content.slice(0, 20) || '新对话',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setConversations(prev => [...prev, newConv]);
      setCurrentConvId(newConv.id);
      convId = newConv.id;
    } else if (messages.length === 0) {
      // 更新标题
      updateConversationTitle(convId, content);
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    const assistantMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      isLoading: true,
    };

    const newMessages = [...messages, userMessage, assistantMessage];
    setMessages(newMessages);
    updateCurrentConversation(newMessages);
    setIsLoading(true);

    try {
      const history = newMessages.slice(0, -1); // 不包含正在生成的消息
      let fullContent = '';

      const stream = provider === 'deepseek'
        ? deepseekStreamChat(history)
        : geminiStreamChat(history);

      for await (const chunk of stream) {
        fullContent += chunk;
        setMessages(prev => {
          const updated = [...prev];
          const lastMsg = updated[updated.length - 1];
          if (lastMsg.role === 'assistant') {
            lastMsg.content = fullContent;
          }
          return updated;
        });
      }

      setMessages(prev => {
        const updated = [...prev];
        const lastMsg = updated[updated.length - 1];
        if (lastMsg.role === 'assistant') {
          lastMsg.isLoading = false;
        }
        updateCurrentConversation(updated);
        return updated;
      });
    } catch (error) {
      console.error('发送消息失败:', error);
      let errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes('Insufficient Balance')) {
        errorMessage = '账户余额不足，请充值后重试。';
      } else if (errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
        errorMessage = 'API Key 无效，请检查设置。';
      } else if (errorMessage.includes('429') || errorMessage.includes('Rate limit') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
        errorMessage = '请求太频繁，请稍等几秒后再试。';
      } else {
        errorMessage = '抱歉，发生了错误：' + errorMessage;
      }
      setMessages(prev => {
        const updated = [...prev];
        const lastMsg = updated[updated.length - 1];
        if (lastMsg.role === 'assistant') {
          lastMsg.content = errorMessage;
          lastMsg.isLoading = false;
        }
        updateCurrentConversation(updated);
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  }, [messages, currentConvId, isConfigValid, updateCurrentConversation, updateConversationTitle, provider]);

  const handleSaveSettings = useCallback(() => {
    const dsConfig = getDeepSeekConfig();
    const gemConfig = getGeminiConfig();
    const appConfig = {
      provider,
      deepseek: dsConfig,
      gemini: gemConfig,
    };
    saveConfig(appConfig);
    const activeConfig = provider === 'deepseek' ? dsConfig : gemConfig;
    setIsConfigValid(!!activeConfig.apiKey);
    setIsSettingsOpen(false);
  }, [provider]);

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        currentId={currentConvId}
        onNewChat={createNewConversation}
        onSelect={selectConversation}
        onDelete={deleteConversation}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <ChatContainer
          conversation={conversations.find(c => c.id === currentConvId) || null}
          messages={messages}
          isLoading={isLoading}
          isConfigValid={isConfigValid}
          onSendMessage={sendMessage}
          onNewChat={createNewConversation}
        />
        <TestContentDisplay />
      </div>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={handleSaveSettings}
        provider={provider}
        onProviderChange={setProvider}
      />
    </div>
  );
}

export default App;
