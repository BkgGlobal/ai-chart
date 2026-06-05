import { useState } from 'react';
import { X, Key, Server, Thermometer, Hash, Sparkles } from 'lucide-react';
import { DeepSeekConfig, GeminiConfig, ProviderType } from '../types';
import { getConfig as getDeepSeekConfig, setConfig as setDeepSeekConfig } from '../services/deepseek';
import { getConfig as getGeminiConfig, setConfig as setGeminiConfig } from '../services/gemini';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  provider: ProviderType;
  onProviderChange: (provider: ProviderType) => void;
}

export default function SettingsModal({ isOpen, onClose, provider, onProviderChange }: Props) {
  const [dsConfig, setDsConfig] = useState<DeepSeekConfig>(getDeepSeekConfig());
  const [gemConfig, setGemConfig] = useState<GeminiConfig>(getGeminiConfig());

  if (!isOpen) return null;

  const handleSave = () => {
    setDeepSeekConfig(dsConfig);
    setGeminiConfig(gemConfig);
    onClose();
  };

  const activeConfig = provider === 'deepseek' ? dsConfig : gemConfig;
  const setActiveConfig = provider === 'deepseek' ? setDsConfig : setGemConfig;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>设置</h2>
          <button className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>
              <Sparkles size={16} />
              模型提供商
            </label>
            <select
              value={provider}
              onChange={e => onProviderChange(e.target.value as ProviderType)}
            >
              <option value="deepseek">DeepSeek</option>
              <option value="gemini">Google Gemini</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              <Key size={16} />
              API Key
            </label>
            <input
              type="password"
              value={activeConfig.apiKey}
              onChange={e => setActiveConfig({ ...activeConfig, apiKey: e.target.value })}
              placeholder={provider === 'deepseek' ? '输入 DeepSeek API Key' : '输入 Gemini API Key'}
            />
          </div>

          <div className="form-group">
            <label>
              <Server size={16} />
              API 地址
            </label>
            <input
              type="text"
              value={activeConfig.baseUrl}
              onChange={e => setActiveConfig({ ...activeConfig, baseUrl: e.target.value })}
              placeholder={provider === 'deepseek' ? 'https://api.deepseek.com/v1' : 'https://generativelanguage.googleapis.com/v1beta/openai'}
            />
          </div>

          <div className="form-group">
            <label>
              <Hash size={16} />
              模型
            </label>
            <select
              value={activeConfig.model}
              onChange={e => setActiveConfig({ ...activeConfig, model: e.target.value })}
            >
              {provider === 'deepseek' ? (
                <>
                  <option value="deepseek-chat">deepseek-chat</option>
                  <option value="deepseek-coder">deepseek-coder</option>
                </>
              ) : (
                <>
                  <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                  <option value="gemini-2.0-flash-lite">gemini-2.0-flash-lite</option>
                  <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                </>
              )}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                <Thermometer size={16} />
                温度 (0-2)
              </label>
              <input
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={activeConfig.temperature}
                onChange={e => setActiveConfig({ ...activeConfig, temperature: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>
                <Hash size={16} />
                最大 Token
              </label>
              <input
                type="number"
                min="1"
                max="8192"
                value={activeConfig.maxTokens}
                onChange={e => setActiveConfig({ ...activeConfig, maxTokens: parseInt(e.target.value) })}
              />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>取消</button>
          <button className="btn-primary" onClick={handleSave}>保存</button>
        </div>
      </div>
    </div>
  );
}
