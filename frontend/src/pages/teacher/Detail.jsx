import React, { useState, useEffect } from 'react';
import { Button, Card, Col, Row, Tabs, List, Modal, Input, DatePicker, message, Select, Tag, Collapse, Typography, Empty, Tooltip, Popconfirm } from 'antd';
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined, PlusOutlined, FileTextOutlined, NotificationOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { isLoggedIn, getUser } from '../../utils/auth';
import api from '../../api';
import dayjs from 'dayjs';

const TeacherDetail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cid = searchParams.get('id');

  const [courseInfo, setCourseInfo] = useState({});
  const [works, setWorks] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [wName, setWName] = useState([]);
  const [selectedWork, setSelectedWork] = useState('');
  const [answerFilter, setAnswerFilter] = useState('0');

  // 发布作业相关
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [newWork, setNewWork] = useState({ wtitle: '', tcontent: '', deadline: '', scale: 1 });
  // 发布公告相关
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [newMessage, setNewMessage] = useState({ mtitle: '', mcontent: '' });
  // 批改相关
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState(null);
  const [correction, setCorrection] = useState('');
  const [score, setScore] = useState('');

  useEffect(() => {
    if (!isLoggedIn() || getUser().identify !== 'teacher') {
      navigate('/teacher/login');
      return;
    }
    if (cid) loadAll();
    const handleAiActionCompleted = () => {
      if (cid) loadAll();
    };
    window.addEventListener('ktp:ai-action-completed', handleAiActionCompleted);
    return () => window.removeEventListener('ktp:ai-action-completed', handleAiActionCompleted);
  }, [cid]);

  const loadAll = () => {
    loadCourseInfo();
    loadWorks();
    loadMessages();
  };

  const loadCourseInfo = async () => {
    try {
      const res = await api.post('/course/getOneCourse', { id: cid });
      setCourseInfo(res.data);
    } catch (err) { console.error(err); }
  };

  const loadWorks = async () => {
    try {
      const res = await api.post('/twork/findWorksForTeacher', { id: cid });
      setWorks(res.data || []);
    } catch (err) { console.error(err); }
  };

  const loadMessages = async () => {
    try {
      const res = await api.post('/message/getMessageListForTeacher', { cid });
      setMessages(res.data || []);
    } catch (err) { console.error(err); }
  };

  const loadNameList = async () => {
    try {
      const res = await api.post('/twork/getNameList', { id: cid });
      setWName(res.data || []);
      if (res.data && res.data.length > 0) {
        setSelectedWork(res.data[0].twid);
        loadAnswers(res.data[0].twid, answerFilter);
      }
    } catch (err) { console.error(err); }
  };

  const loadAnswers = async (twid, kind) => {
    try {
      const res = await api.post('/swork/getAnswers', { twid, kind: kind || '0' });
      setAnswers(res.data || []);
    } catch (err) { console.error(err); }
  };

  const handlePublishWork = async () => {
    if (!newWork.wtitle) { message.warning('请输入作业标题'); return; }
    setLoading(true);
    try {
      await api.post('/twork/insert', {
        tid: courseInfo.tid,
        cid: cid,
        wtitle: newWork.wtitle,
        tcontent: newWork.tcontent,
        tpublish: dayjs().format('YYYY-MM-DD'),
        deadline: newWork.deadline || dayjs().add(7, 'day').format('YYYY-MM-DD'),
        scale: newWork.scale || 1,
      });
      message.success('作业发布成功');
      setShowPublishModal(false);
      setNewWork({ wtitle: '', tcontent: '', deadline: '', scale: 1 });
      loadWorks();
      loadNameList();
    } catch (err) {
      message.error('发布失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWork = async (twid) => {
    try {
      await api.post('/twork/delete', { id: twid });
      message.success('删除成功');
      loadWorks();
      loadNameList();
    } catch (err) {
      message.error('删除失败');
    }
  };

  const handlePublishMessage = async () => {
    if (!newMessage.mtitle) { message.warning('请输入公告标题'); return; }
    try {
      await api.post('/message/insert', {
        cid: cid,
        mtitle: newMessage.mtitle,
        mcontent: newMessage.mcontent,
        mpublish: dayjs().format('YYYY-MM-DD'),
      });
      message.success('公告发布成功');
      setShowMessageModal(false);
      setNewMessage({ mtitle: '', mcontent: '' });
      loadMessages();
    } catch (err) {
      message.error('发布失败');
    }
  };

  const handleCorrection = async () => {
    if (!currentAnswer) return;
    try {
      if (score !== '') {
        await api.post('/swork/updateScore', { id: currentAnswer.swid, score });
      }
      if (correction !== '') {
        await api.post('/swork/updateCorrection', { id: currentAnswer.swid, correction });
      }
      message.success('批改完成');
      setShowCorrectionModal(false);
      if (selectedWork) loadAnswers(selectedWork, answerFilter);
    } catch (err) {
      message.error('批改失败');
    }
  };

  const [loading, setLoading] = useState(false);

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {/* Header */}
      <div style={{ 
        background: '#fff', padding: '0 24px', 
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', gap: '16px',
        height: '64px', position: 'sticky', top: 0, zIndex: 100
      }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/teacher')}>返回</Button>
        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{courseInfo.cname || '课程详情'}</span>
        <div style={{ flex: 1 }} />
        <Button icon={<TeamOutlined />} onClick={() => navigate('/teacher/member?id=' + cid)}>成员</Button>
      </div>

      {/* 课程信息横幅 */}
      <div style={{
        background: 'linear-gradient(45deg, #1890ff, #36cfc9)',
        padding: '40px',
        borderRadius: '0 0 12px 12px',
        color: '#fff'
      }}>
        <Typography.Title level={2} style={{ color: '#fff', margin: 0 }}>{courseInfo.cname}</Typography.Title>
        <div style={{ marginTop: '8px' }}>
          <Tag color="rgba(255,255,255,0.3)" style={{ color: '#fff' }}>加课码: {courseInfo.invite}</Tag>
          <Tag color="rgba(255,255,255,0.3)" style={{ color: '#fff' }}>人数: {courseInfo.cnum || 0}</Tag>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
        <Card>
          <Tabs defaultActiveKey="work" onChange={(key) => {
            if (key === 'message') loadMessages();
            if (key === 'work') loadWorks();
            if (key === 'grade') loadNameList();
          }}>
            <Tabs.TabPane tab={<span><FileTextOutlined /> 作业</span>} key="work">
              <div style={{ marginBottom: '16px', display: 'flex', gap: '12px' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => {
                  loadNameList();
                  setShowPublishModal(true);
                }}>发布作业</Button>
              </div>
              {works.length === 0 ? (
                <Empty description="暂无作业" />
              ) : (
                <List
                  dataSource={works}
                  renderItem={item => (
                    <List.Item
                      actions={[
                        <Popconfirm title="确定删除此作业?" onConfirm={() => handleDeleteWork(item.twid)}>
                          <Button type="text" danger icon={<DeleteOutlined />}>删除</Button>
                        </Popconfirm>
                      ]}
                    >
                      <List.Item.Meta
                        avatar={<FileTextOutlined style={{ fontSize: '24px', color: '#1890ff' }} />}
                        title={<Typography.Text strong>{item.wtitle}</Typography.Text>}
                        description={
                          <div>
                            <div>{item.tcontent?.substring(0, 100)}</div>
                            <div style={{ marginTop: '4px' }}>
                              <Tag>截止: {item.deadline}</Tag>
                              <Tag color="blue">分值: {item.scale}</Tag>
                              <Tag color="green">提交: {item.submitCount || 0}人</Tag>
                            </div>
                          </div>
                        }
                      />
                    </List.Item>
                  )}
                />
              )}
            </Tabs.TabPane>

            <Tabs.TabPane tab={<span><TeamOutlined /> 批阅</span>} key="grade">
              <Row gutter={[16, 16]} style={{ marginBottom: '16px' }}>
                <Col>
                  <Select style={{ width: 200 }} value={selectedWork} onChange={(value) => {
                    setSelectedWork(value);
                    loadAnswers(value, answerFilter);
                  }} placeholder="选择作业">
                    {wName.map(item => (
                      <Select.Option key={item.twid} value={item.twid}>{item.wtitle}</Select.Option>
                    ))}
                  </Select>
                </Col>
                <Col>
                  <Select style={{ width: 120 }} value={answerFilter} onChange={(value) => {
                    setAnswerFilter(value);
                    if (selectedWork) loadAnswers(selectedWork, value);
                  }}>
                    <Select.Option value="0">不限</Select.Option>
                    <Select.Option value="1">已提交</Select.Option>
                    <Select.Option value="2">未提交</Select.Option>
                  </Select>
                </Col>
              </Row>
              {answers.length === 0 ? (
                <Empty description="暂无提交记录" />
              ) : (
                <Collapse>
                  {answers.map((item) => (
                    <Collapse.Panel 
                      key={item.swid || item.sid} 
                      header={
                        <Row gutter={16} align="middle">
                          <Col span={4}>{item.snum}</Col>
                          <Col span={4}>{item.sname}</Col>
                          <Col span={4}>{item.score != null ? item.score + '分' : '未评分'}</Col>
                          <Col span={4}>{item.spublish || '未提交'}</Col>
                          <Col span={4}>
                            <Tag color={item.correct >= 1 ? 'green' : 'orange'}>
                              {item.correct >= 1 ? '已批改' : '未批改'}
                            </Tag>
                          </Col>
                          <Col span={4}>
                            {item.swid && (
                              <Button size="small" type="primary" onClick={(e) => {
                                e.stopPropagation();
                                setCurrentAnswer(item);
                                setScore(item.score || '');
                                setCorrection(item.correction || '');
                                setShowCorrectionModal(true);
                              }}>批改</Button>
                            )}
                          </Col>
                        </Row>
                      }
                    >
                      <div>
                        <p><strong>提交内容:</strong> {item.scontent || '无'}</p>
                        {item.correction && <p><strong>批改意见:</strong> {item.correction}</p>}
                      </div>
                    </Collapse.Panel>
                  ))}
                </Collapse>
              )}
              <Button style={{ marginTop: '16px' }} onClick={loadNameList}>刷新作业列表</Button>
            </Tabs.TabPane>

            <Tabs.TabPane tab={<span><NotificationOutlined /> 公告</span>} key="message">
              <div style={{ marginBottom: '16px' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowMessageModal(true)}>
                  发布公告
                </Button>
              </div>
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

      {/* 发布作业弹窗 */}
      <Modal
        title="发布作业"
        open={showPublishModal}
        onOk={handlePublishWork}
        onCancel={() => setShowPublishModal(false)}
        confirmLoading={loading}
        width={600}
      >
        <div style={{ padding: '8px 0' }}>
          <Input placeholder="作业标题" value={newWork.wtitle} onChange={e => setNewWork({...newWork, wtitle: e.target.value})}
            style={{ marginBottom: '12px' }} />
          <Input.TextArea rows={4} placeholder="作业要求 (支持文字描述)" value={newWork.tcontent} 
            onChange={e => setNewWork({...newWork, tcontent: e.target.value})} style={{ marginBottom: '12px' }} />
          <Row gutter={16}>
            <Col span={12}>
              <div style={{ marginBottom: '8px' }}>截止日期:</div>
              <DatePicker style={{ width: '100%' }} onChange={(date, dateStr) => setNewWork({...newWork, deadline: dateStr})} />
            </Col>
            <Col span={12}>
              <div style={{ marginBottom: '8px' }}>分值:</div>
              <Input type="number" placeholder="分值" value={newWork.scale} 
                onChange={e => setNewWork({...newWork, scale: e.target.value})} />
            </Col>
          </Row>
        </div>
      </Modal>

      {/* 发布公告弹窗 */}
      <Modal
        title="发布公告"
        open={showMessageModal}
        onOk={handlePublishMessage}
        onCancel={() => setShowMessageModal(false)}
        width={600}
      >
        <div style={{ padding: '8px 0' }}>
          <Input placeholder="公告标题" value={newMessage.mtitle} 
            onChange={e => setNewMessage({...newMessage, mtitle: e.target.value})} style={{ marginBottom: '12px' }} />
          <Input.TextArea rows={4} placeholder="公告内容" value={newMessage.mcontent} 
            onChange={e => setNewMessage({...newMessage, mcontent: e.target.value})} />
        </div>
      </Modal>

      {/* 批改弹窗 */}
      <Modal
        title="批改作业"
        open={showCorrectionModal}
        onOk={handleCorrection}
        onCancel={() => setShowCorrectionModal(false)}
        width={600}
      >
        <div style={{ padding: '8px 0' }}>
          <div style={{ marginBottom: '12px' }}>
            <strong>学生:</strong> {currentAnswer?.sname} ({currentAnswer?.snum})
          </div>
          <div style={{ marginBottom: '12px' }}>
            <strong>提交内容:</strong> {currentAnswer?.scontent || '无'}
          </div>
          <Input placeholder="评分" value={score} onChange={e => setScore(e.target.value)} style={{ marginBottom: '12px' }} />
          <Input.TextArea rows={4} placeholder="批改意见" value={correction} 
            onChange={e => setCorrection(e.target.value)} />
        </div>
      </Modal>
    </div>
  );
};

export default TeacherDetail;
