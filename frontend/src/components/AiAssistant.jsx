import React, { useEffect, useRef, useState } from 'react';
import { Button, Input, Tooltip, message as antdMessage } from 'antd';
import { CloseOutlined, MessageOutlined, RobotOutlined, SendOutlined } from '@ant-design/icons';
import api from '../api';
import { getUser } from '../utils/auth';
import './AiAssistant.css';

const { TextArea } = Input;

const welcomeMessage = {
  role: 'assistant',
  content: '你好，我是课堂 AI 助手。你可以问我课程学习、作业思路或平台使用相关问题，也可以让我帮你创建课程、加入课程、发布作业或公告。',
};

const AiAssistant = () => {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([welcomeMessage]);
  const messageEndRef = useRef(null);

  useEffect(() => {
    if (open) {
      messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = async () => {
    const question = inputValue.trim();
    if (!question || loading) {
      return;
    }

    const nextMessages = [...messages, { role: 'user', content: question }];
    setMessages(nextMessages);
    setInputValue('');
    setLoading(true);

    try {
      const chatMessages = nextMessages
        .filter((item) => item.content && item !== welcomeMessage)
        .map((item) => ({ role: item.role, content: item.content }));

      const response = await api.post('/ai/chat', {
        messages: chatMessages,
        user: getUser(),
      }, { timeout: 90000 });
      const result = response.data;
      if (result?.code !== 200) {
        throw new Error(result?.msg || 'AI 请求失败');
      }

      const answer = result?.data?.answer || 'AI 暂时没有返回内容。';
      if (Array.isArray(result?.data?.actions) && result.data.actions.length > 0) {
        window.dispatchEvent(new CustomEvent('ktp:ai-action-completed', {
          detail: { actions: result.data.actions },
        }));
      }
      setMessages((current) => [...current, { role: 'assistant', content: answer }]);
    } catch (error) {
      const errorText = error?.response?.data?.msg || error?.message || 'AI 服务暂时不可用';
      antdMessage.error(errorText);
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: `请求失败：${errorText}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="ai-assistant">
      {open && (
        <section className="ai-assistant-panel" aria-label="AI 对话窗口">
          <header className="ai-assistant-header">
            <div className="ai-assistant-title">
              <span className="ai-assistant-avatar"><RobotOutlined /></span>
              <div>
                <div className="ai-assistant-name">AI 助手</div>
                <div className="ai-assistant-status">在线问答</div>
              </div>
            </div>
            <Tooltip title="关闭">
              <Button
                type="text"
                shape="circle"
                icon={<CloseOutlined />}
                onClick={() => setOpen(false)}
              />
            </Tooltip>
          </header>

          <div className="ai-assistant-messages">
            {messages.map((item, index) => (
              <div className={`ai-message-row ${item.role === 'user' ? 'is-user' : 'is-assistant'}`} key={`${item.role}-${index}`}>
                <div className="ai-message-bubble">{item.content}</div>
              </div>
            ))}
            {loading && (
              <div className="ai-message-row is-assistant">
                <div className="ai-message-bubble is-loading">正在处理...</div>
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          <footer className="ai-assistant-input">
            <TextArea
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入问题，按 Enter 发送"
              autoSize={{ minRows: 1, maxRows: 4 }}
              disabled={loading}
            />
            <Tooltip title="发送">
              <Button
                type="primary"
                shape="circle"
                icon={<SendOutlined />}
                onClick={sendMessage}
                loading={loading}
                disabled={!inputValue.trim()}
              />
            </Tooltip>
          </footer>
        </section>
      )}

      {!open && (
        <Tooltip title="AI 助手" placement="left">
          <Button
            className="ai-assistant-fab"
            type="primary"
            shape="circle"
            icon={<MessageOutlined />}
            onClick={() => setOpen(true)}
            aria-label="打开 AI 助手"
          />
        </Tooltip>
      )}
    </div>
  );
};

export default AiAssistant;
