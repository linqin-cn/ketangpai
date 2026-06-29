import React, { useState, useEffect } from 'react';
import { Button, Card, Col, Row, Tabs, List, Modal, Input, DatePicker, message, Select, Tag, Collapse, Typography, Empty, Tooltip, Popconfirm, Switch, Checkbox, Dropdown } from 'antd';
import { ArrowLeftOutlined, DeleteOutlined, PlusOutlined, FileTextOutlined, NotificationOutlined, TeamOutlined, MessageOutlined, MoreOutlined } from '@ant-design/icons';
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
  const [topics, setTopics] = useState([]);
  const [discussionDisabled, setDiscussionDisabled] = useState(false);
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
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [topicForm, setTopicForm] = useState({ title: '', content: '' });
  const [showTopicDetailModal, setShowTopicDetailModal] = useState(false);
  const [topicDetail, setTopicDetail] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [anonymousReply, setAnonymousReply] = useState(false);

  const renderSubmissionContent = (content) => {
    if (!content) return '无';
    const lines = String(content).split('\n').filter(Boolean);
    return lines.map((line, index) => {
      if (line.startsWith('[附件]')) {
        const [name, url] = line.replace('[附件]', '').split('|');
        if (url) {
          return (
            <div key={`${url}-${index}`}>
              <a href={`http://localhost:8080${url}`} target="_blank" rel="noreferrer">{name || '附件'}</a>
            </div>
          );
        }
      }
      return <div key={`${line}-${index}`}>{line}</div>;
    });
  };

  const displayName = (item) => item?.userName || item?.user_name || (item?.identify === 'teacher' ? '教师' : '学生');
  const displayTime = (item) => item?.createTime || item?.create_time || '';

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
    loadTopics();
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

  const loadTopics = async () => {
    try {
      const res = await api.post('/topic/list', { cid });
      if (res.data.code === 200) {
        setTopics(res.data.data?.topics || []);
        setDiscussionDisabled(Boolean(res.data.data?.discussionDisabled));
      }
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
    const scoreText = String(score).trim();
    if (scoreText !== '' && Number.isNaN(Number(scoreText))) {
      message.warning('评分必须是数字');
      return;
    }
    try {
      if (scoreText !== '') {
        await api.post('/swork/updateScore', { id: currentAnswer.swid, score: Number(scoreText) });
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

  const handleRemindSubmit = async (student) => {
    if (!selectedWork || !student?.sid) return;
    try {
      const res = await api.post('/message/remindHomework', { twid: selectedWork, sid: student.sid });
      if (res.data.msg === 'success') {
        message.success('催交通知已发送');
      } else {
        message.error('催交失败');
      }
    } catch (err) {
      message.error('催交失败');
    }
  };

  const getTeacherTopicUser = async () => {
    const res = await api.post('/teacher/getInfo', { phone: getUser().id });
    return { userId: res.data.tid, userName: res.data.tname || '教师', identify: 'teacher' };
  };

  const openTopicModal = (topic = null) => {
    setEditingTopic(topic);
    setTopicForm({
      title: topic?.title || '',
      content: topic?.content?.replace(/^\[PIN\]/, '') || '',
    });
    setShowTopicModal(true);
  };

  const handleSaveTopic = async () => {
    if (!topicForm.title.trim()) { message.warning('请输入话题标题'); return; }
    const user = await getTeacherTopicUser();
    const url = editingTopic ? '/topic/update' : '/topic/add';
    const payload = editingTopic
      ? { topicId: editingTopic.topicId, ...topicForm, ...user }
      : { cid, ...topicForm, ...user };
    const res = await api.post(url, payload);
    if (res.data.code === 200) {
      message.success(editingTopic ? '话题已更新' : '话题已发布');
      setShowTopicModal(false);
      loadTopics();
    } else {
      message.error(res.data.msg || '操作失败');
    }
  };

  const openTopicDetail = async (topic) => {
    const res = await api.post('/topic/detail', { topicId: topic.topicId });
    if (res.data.code === 200) {
      setTopicDetail(res.data.data);
      setShowTopicDetailModal(true);
    }
  };

  const handleReplyTopic = async () => {
    if (!replyContent.trim() || !topicDetail?.topic) return;
    const user = await getTeacherTopicUser();
    const res = await api.post('/topic/reply', { topicId: topicDetail.topic.topicId, content: replyContent.trim(), anonymous: anonymousReply, ...user });
    if (res.data.code === 200) {
      setReplyContent('');
      setAnonymousReply(false);
      openTopicDetail(topicDetail.topic);
      loadTopics();
    } else {
      message.error(res.data.msg || '回复失败');
    }
  };

  const handleDeleteTopic = (topic) => {
    Modal.confirm({
      title: '删除话题',
      content: `确定删除“${topic.title}”吗？`,
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        const user = await getTeacherTopicUser();
        const res = await api.post('/topic/delete', { topicId: topic.topicId, ...user });
        if (res.data.code === 200) { message.success('话题已删除'); loadTopics(); }
        else message.error(res.data.msg || '删除失败');
      },
    });
  };

  const handlePinTopic = async (topic, pinned) => {
    const user = await getTeacherTopicUser();
    const res = await api.post('/topic/pin', { topicId: topic.topicId, pinned: String(pinned), ...user });
    if (res.data.code === 200) loadTopics();
    else message.error(res.data.msg || '操作失败');
  };

  const handleDiscussionToggle = async (checked) => {
    const user = await getTeacherTopicUser();
    const res = await api.post('/topic/discussion', { cid, disabled: String(checked), ...user });
    if (res.data.code === 200) { setDiscussionDisabled(checked); message.success(checked ? '已禁止学生话题讨论' : '已允许学生话题讨论'); }
    else message.error(res.data.msg || '设置失败');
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
            if (key === 'topic') loadTopics();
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
                            {!item.swid && (
                              <Button size="small" onClick={(e) => {
                                e.stopPropagation();
                                handleRemindSubmit(item);
                              }}>催交</Button>
                            )}
                          </Col>
                        </Row>
                      }
                    >
                      <div>
                        <div><strong>提交内容:</strong> {renderSubmissionContent(item.scontent)}</div>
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

            <Tabs.TabPane tab={<span><MessageOutlined /> 话题</span>} key="topic">
              <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => openTopicModal()}>发起新话题</Button>
                <span><Switch checked={discussionDisabled} onChange={handleDiscussionToggle} /> 禁止学生话题讨论</span>
              </div>
              {topics.length === 0 ? <Empty description="暂无话题" /> : (
                <List dataSource={topics} renderItem={(topic) => {
                  const pinned = topic.content?.startsWith('[PIN]');
                  return (
                    <List.Item actions={[
                      <Dropdown menu={{ items: [
                        { key: 'pin', label: pinned ? '取消置顶' : '置顶' },
                        { key: 'edit', label: '编辑' },
                        { key: 'delete', label: '删除', danger: true },
                      ], onClick: ({ key }) => {
                        if (key === 'pin') handlePinTopic(topic, !pinned);
                        if (key === 'edit') openTopicModal(topic);
                        if (key === 'delete') handleDeleteTopic(topic);
                      } }}><Button type="text" icon={<MoreOutlined />} /></Dropdown>
                    ]}>
                      <List.Item.Meta
                        title={<span>{pinned && <Tag color="blue">置顶</Tag>}{topic.title}</span>}
                        description={<div onClick={() => openTopicDetail(topic)} style={{ cursor: 'pointer' }}>
                          <div>{topic.content?.replace(/^\[PIN\]/, '')}</div>
                          <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>{topic.identify === 'teacher' ? '教师' : '学生'}：{displayName(topic)} · {displayTime(topic)}</div>
                        </div>}
                      />
                    </List.Item>
                  );
                }} />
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
            <strong>提交内容:</strong> {renderSubmissionContent(currentAnswer?.scontent)}
          </div>
          <Input type="number" placeholder="评分" value={score} onChange={e => setScore(e.target.value)} style={{ marginBottom: '12px' }} />
          <Input.TextArea rows={4} placeholder="批改意见" value={correction} 
            onChange={e => setCorrection(e.target.value)} />
        </div>
      </Modal>

      <Modal
        title={editingTopic ? '编辑话题' : '发起新话题'}
        open={showTopicModal}
        onOk={handleSaveTopic}
        onCancel={() => setShowTopicModal(false)}
        width={640}
      >
        <Input placeholder="话题标题" value={topicForm.title} onChange={e => setTopicForm({ ...topicForm, title: e.target.value })} style={{ marginBottom: 12 }} />
        <Input.TextArea rows={5} placeholder="话题内容" value={topicForm.content} onChange={e => setTopicForm({ ...topicForm, content: e.target.value })} />
      </Modal>

      <Modal
        title={topicDetail?.topic?.title || '话题详情'}
        open={showTopicDetailModal}
        onCancel={() => setShowTopicDetailModal(false)}
        footer={<Button type="primary" onClick={handleReplyTopic}>回复</Button>}
        width={720}
      >
        <Typography.Paragraph>{topicDetail?.topic?.content?.replace(/^\[PIN\]/, '')}</Typography.Paragraph>
        <List
          header="回复"
          dataSource={topicDetail?.replyList || []}
          locale={{ emptyText: '暂无回复' }}
          renderItem={(reply) => (
            <List.Item>
              <List.Item.Meta title={`${displayName(reply)} · ${displayTime(reply)}`} description={reply.content} />
            </List.Item>
          )}
        />
        <Input.TextArea rows={3} placeholder="写下回复" value={replyContent} onChange={e => setReplyContent(e.target.value)} style={{ marginTop: 12 }} />
        <Checkbox checked={anonymousReply} onChange={e => setAnonymousReply(e.target.checked)} style={{ marginTop: 8 }}>匿名回复</Checkbox>
      </Modal>
    </div>
  );
};

export default TeacherDetail;
