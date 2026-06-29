import React, { useState, useEffect } from 'react';
import { Button, Card, Col, Row, Tabs, List, Modal, Input, Upload, message, Tag, Empty, Typography } from 'antd';
import { ArrowLeftOutlined, FileTextOutlined, NotificationOutlined, UploadOutlined, PlusOutlined, PaperClipOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { isLoggedIn, getUser } from '../../utils/auth';
import api from '../../api';
import dayjs from 'dayjs';

const StudentDetail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cid = searchParams.get('id');

  const [courseInfo, setCourseInfo] = useState({});
  const [works, setWorks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [currentWork, setCurrentWork] = useState(null);
  const [submitContent, setSubmitContent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn() || getUser().identify !== 'student') {
      navigate('/student/login');
      return;
    }
    if (cid) {
      loadCourseInfo();
      loadWorks();
      loadMessages();
    }
    const handleAiActionCompleted = () => {
      if (cid) {
        loadCourseInfo();
        loadWorks();
        loadMessages();
      }
    };
    window.addEventListener('ktp:ai-action-completed', handleAiActionCompleted);
    return () => window.removeEventListener('ktp:ai-action-completed', handleAiActionCompleted);
  }, [cid]);

  const loadCourseInfo = async () => {
    try {
      const res = await api.post('/course/getOneCourse', { id: cid });
      setCourseInfo(res.data);
    } catch (err) { console.error(err); }
  };

  const loadWorks = async () => {
    try {
      const infoRes = await api.post('/student/getInfo', { phone: getUser().id });
      const sid = infoRes.data.sid;
      const res = await api.post('/twork/findWorksForStudent', { cid, sid });
      setWorks(res.data || []);
    } catch (err) { console.error(err); }
  };

  const loadMessages = async () => {
    try {
      const res = await api.post('/message/getMessageListForStudent', { cid });
      setMessages(res.data || []);
    } catch (err) { console.error(err); }
  };

  const handleSubmitWork = async () => {
    if (!submitContent && !currentWork?._file) {
      message.warning('请输入提交内容或上传文件');
      return;
    }
    setLoading(true);
    try {
      const infoRes = await api.post('/student/getInfo', { phone: getUser().id });
      const sid = infoRes.data.sid;
      await api.post('/swork/insert', {
        twid: currentWork.twid,
        sid: sid,
        scontent: submitContent || currentWork._fileUrl || '',
        spublish: dayjs().format('YYYY-MM-DD'),
      });
      message.success('作业提交成功');
      setShowSubmitModal(false);
      setSubmitContent('');
      loadWorks();
    } catch (err) {
      message.error('提交失败');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (options) => {
    const formData = new FormData();
    formData.append('file', options.file);
    formData.append('type', 'homework');
    try {
      const res = await api.post('/upload/file', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.msg === 'success') {
        message.success('文件上传成功');
        setCurrentWork({ ...currentWork, _fileUrl: res.data.filepath, _fileName: res.data.filename });
        options.onSuccess(res.data);
      }
    } catch (err) {
      message.error('上传失败');
      options.onError(err);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{ 
        background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', gap: '16px', height: '64px', position: 'sticky', top: 0, zIndex: 100
      }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/student')}>返回</Button>
        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{courseInfo.cname || '课程详情'}</span>
        <div style={{ flex: 1 }} />
        <Button icon={<FileTextOutlined />} onClick={() => navigate('/student/member?id=' + cid)}>成员</Button>
      </div>

      <div style={{
        background: 'linear-gradient(45deg, #667eea, #764ba2)',
        padding: '40px', borderRadius: '0 0 12px 12px', color: '#fff'
      }}>
        <Typography.Title level={2} style={{ color: '#fff', margin: 0 }}>{courseInfo.cname}</Typography.Title>
        <div style={{ marginTop: '8px' }}>
          <Tag color="rgba(255,255,255,0.3)" style={{ color: '#fff' }}>加课码: {courseInfo.invite}</Tag>
          <Tag color="rgba(255,255,255,0.3)" style={{ color: '#fff' }}>人数: {courseInfo.cnum || 0}</Tag>
        </div>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px' }}>
        <Card>
          <Tabs defaultActiveKey="work" onChange={(key) => {
            if (key === 'message') loadMessages();
            if (key === 'work') loadWorks();
          }}>
            <Tabs.TabPane tab={<span><FileTextOutlined /> 作业</span>} key="work">
              {works.length === 0 ? (
                <Empty description="暂无作业" />
              ) : (
                <List
                  dataSource={works}
                  renderItem={item => (
                    <List.Item
                      actions={[
                        !item.swid ? (
                          <Button type="primary" icon={<UploadOutlined />} size="small"
                            onClick={() => { setCurrentWork(item); setShowSubmitModal(true); }}>
                            提交作业
                          </Button>
                        ) : (
                          <Tag color="green">已提交</Tag>
                        )
                      ]}
                    >
                      <List.Item.Meta
                        avatar={<FileTextOutlined style={{ fontSize: '24px', color: '#667eea' }} />}
                        title={<Typography.Text strong>{item.wtitle}</Typography.Text>}
                        description={
                          <div>
                            <div>{item.tcontent?.substring(0, 150)}</div>
                            <div style={{ marginTop: '4px' }}>
                              <Tag>截止: {item.deadline}</Tag>
                              <Tag color="blue">分值: {item.scale}</Tag>
                              {item.score != null && <Tag color="green">成绩: {item.score}</Tag>}
                              {item.correction && <Tag color="orange">评语: {item.correction}</Tag>}
                            </div>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Tabs.TabPane>

            <Tabs.TabPane tab={<span><NotificationOutlined /> 公告</span>} key="message">
              {messages.length === 0 ? (
                <Empty description="暂无公告" />
              ) : (
                <List
                  dataSource={messages}
                  renderItem={item => (
                    <List.Item>
                      <List.Item.Meta
                        title={item.mtitle}
                        description={
                          <div>
                            <div>{item.mcontent}</div>
                            <div style={{ color: '#999', fontSize: '12px', marginTop: '4px' }}>{item.mpublish}</div>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Tabs.TabPane>
          </Tabs>
        </Card>
      </div>

      <Modal
        title="提交作业"
        open={showSubmitModal}
        onOk={handleSubmitWork}
        onCancel={() => { setShowSubmitModal(false); setSubmitContent(''); }}
        confirmLoading={loading}
        width={600}
      >
        <div style={{ padding: '8px 0' }}>
          <div style={{ marginBottom: '12px' }}>
            <strong>作业:</strong> {currentWork?.wtitle}
          </div>
          <Input.TextArea rows={4} placeholder="输入作业内容" value={submitContent} 
            onChange={e => setSubmitContent(e.target.value)} style={{ marginBottom: '12px' }} />
          <div style={{ marginBottom: '8px' }}>或上传附件:</div>
          <Upload customRequest={handleUpload} maxCount={3}>
            <Button icon={<PaperClipOutlined />}>上传文件</Button>
          </Upload>
          {currentWork?._fileName && (
            <div style={{ marginTop: '8px', color: '#52c41a' }}>已上传: {currentWork._fileName}</div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default StudentDetail;
