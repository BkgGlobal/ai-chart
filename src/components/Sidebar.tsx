import React from 'react';
import { Plus, MessageSquare, Trash2, Settings } from 'lucide-react';
import { Conversation } from '../types';

interface Props {
  conversations: Conversation[];
  currentId: string | null;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
}

const Sidebar: React.FC<Props> = ({
  conversations,
  currentId,
  onNewChat,
  onSelect,
  onDelete,
  onOpenSettings,
}) => {
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (days === 1) return '昨天';
    if (days < 7) return `${days} 天前`;
    return date.toLocaleDateString('zh-CN');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <button className="new-chat-btn" onClick={onNewChat}>
          <Plus size={18} />
          新对话
        </button>
      </div>

      <div className="sidebar-content">
        {conversations.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={40} opacity={0.3} />
            <p>暂无对话记录</p>
          </div>
        ) : (
          <div className="conversation-list">
            {conversations.map(conv => (
              <div
                key={conv.id}
                className={`conversation-item ${conv.id === currentId ? 'active' : ''}`}
                onClick={() => onSelect(conv.id)}
              >
                <MessageSquare size={16} />
                <div className="conversation-info">
                  <span className="conversation-title">{conv.title}</span>
                  <span className="conversation-time">{formatDate(conv.updatedAt)}</span>
                </div>
                <button
                  className="delete-btn"
                  onClick={e => {
                    e.stopPropagation();
                    onDelete(conv.id);
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <button className="settings-btn" onClick={onOpenSettings}>
          <Settings size={18} />
          设置
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
