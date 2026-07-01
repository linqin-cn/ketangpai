import React, { useState, useEffect } from 'react';
import { Button, Card, Tabs, List, Modal, Input, Upload, message, Tag, Empty, Typography, Checkbox, Dropdown, Select, Space } from 'antd';
import { ArrowLeftOutlined, FileTextOutlined, NotificationOutlined, UploadOutlined, PlusOutlined, PaperClipOutlined, MessageOutlined, MoreOutlined, FolderOpenOutlined, LinkOutlined, DownloadOutlined } from '@ant-design/icons';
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
  const [topics, setTopics] = useState([]);
  const [discussionDisabled, setDiscussionDisabled] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [currentWork, setCurrentWork] = useState(null);
  const [submitContent, setSubmitContent] = useState('');
  const [submitFiles, setSubmitFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [topicForm, setTopicForm] = useState({ title: '', content: '' });
  const [showTopicDetailModal, setShowTopicDetailModal] = useState(false);
  const [topicDetail, setTopicDetail] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [anonymousReply, setAnonymousReply] = useState(false);
  const [resources, setResources] = useState([]);
  const [resourceFolder, setResourceFolder] = useState('__ALL__');

  const RESOURCE_FOLDER_SEPARATOR = '|||';

  const parseResourceFilename = (rawFilename = '') => {
    const index = rawFilename.indexOf(RESOURCE_FOLDER_SEPARATOR);
    if (index === -1) return { folder: '', name: rawFilename };
    return {
      folder: rawFilename.slice(0, index),
      name: rawFilename.slice(index + RESOURCE_FOLDER_SEPARATOR.length),
    };
  };

  const normalizedResources = resources.map((item) => {
    const { folder, name } = parseResourceFilename(item.filename || '');
    return {
      ...item,
      type: Number(item.type || 0),
      folder,
      displayName: Number(item.type || 0) === 2 ? item.filename : name,
    };
  });

  const folderList = Array.from(new Set(normalizedResources
    .filter((item) => item.type === 2)
    .map((item) => item.displayName)
    .concat(normalizedResources.filter((item) => item.folder).map((item) => item.folder))))
    .filter(Boolean);

  useEffect(() => {
    if (!isLoggedIn() || getUser().identify !== 'student') {
      navigate('/student/login');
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
    loadResources();
  };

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
      const infoRes = await api.post('/student/getInfo', { phone: getUser().id });
      const res = await api.post('/message/getMessageListForStudent', { cid, sid: infoRes.data.sid });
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

  const loadResources = async () => {
    try {
      const res = await api.post('/courseFile/list', { cid });
      if (res.data.code === 200) {
        setResources(res.data.data || []);
      } else {
        setResources([]);
      }
    } catch (err) { console.error(err); }
  };

  const getStudentTopicUser = async () => {
    const res = await api.post('/student/getInfo', { phone: getUser().id });
    return { userId: res.data.sid, userName: res.data.sname || '学生', identify: 'student' };
  };

  const displayName = (item) => item?.userName || item?.user_name || (item?.identify === 'teacher' ? '教师' : '学生');
  const displayTime = (item) => item?.createTime || item?.create_time || '';

  const handleSubmitWork = async () => {
    if (!submitContent.trim() && submitFiles.length === 0) {
      message.warning('请输入提交内容或上传文件');
      return;
    }
    setLoading(true);
    try {
      const infoRes = await api.post('/student/getInfo', { phone: getUser().id });
      const sid = infoRes.data.sid;
      const fileContent = submitFiles.map((file) => `[附件]${file.name}|${file.url}`).join('\n');
      const scontent = [submitContent.trim(), fileContent].filter(Boolean).join('\n');
      await api.post('/swork/insert', {
        twid: currentWork.twid,
        sid,
        scontent,
        spublish: dayjs().format('YYYY-MM-DD'),
      });
      message.success('作业提交成功');
      setShowSubmitModal(false);
      setSubmitContent('');
      setSubmitFiles([]);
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
        setSubmitFiles((current) => [
          ...current,
          { uid: options.file.uid, name: res.data.filename, url: res.data.filepath },
        ]);
        options.onSuccess(res.data);
      }
    } catch (err) {
      message.error('上传失败');
      options.onError(err);
    }
  };

  const openTopicModal = (topic = null) => {
    if (discussionDisabled && !topic) {
      message.warning('教师已禁止学生话题讨论');
      return;
    }
    setEditingTopic(topic);
    setTopicForm({ title: topic?.title || '', content: topic?.content?.replace(/^\[PIN\]/, '') || '' });
    setShowTopicModal(true);
  };

  const handleSaveTopic = async () => {
    if (!topicForm.title.trim()) {
      message.warning('请输入话题标题');
      return;
    }
    const user = await getStudentTopicUser();
    const url = editingTopic ? '/topic/update' : '/topic/add';
    const payload = editingTopic ? { topicId: editingTopic.topicId, ...topicForm, ...user } : { cid, ...topicForm, ...user };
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
    if (discussionDisabled) {
      message.warning('教师已禁止学生话题讨论');
      return;
    }
    if (!replyContent.trim() || !topicDetail?.topic) return;
    const user = await getStudentTopicUser();
    const res = await api.post('/topic/reply', {
      topicId: topicDetail.topic.topicId,
      content: replyContent.trim(),
      anonymous: anonymousReply,
      ...user,
    });
    if (res.data.code === 200) {
      setReplyContent('');
      setAnonymousReply(false);
      openTopicDetail(topicDetail.topic);
      loadTopics();
    } else {
      message.error(res.data.msg || '回复失败');
    }
  };

  const handleDeleteTopic = async (topic) => {
    const user = await getStudentTopicUser();
    const res = await api.post('/topic/delete', { topicId: topic.topicId, ...user });
    if (res.data.code === 200) {
      message.success('话题已删除');
      loadTopics();
    } else {
      message.error(res.data.msg || '删除失败');
    }
  };

  const handleDownloadResource = (resource) => {
    if (resource.type === 1) {
      window.open(resource.filepath, '_blank', 'noopener,noreferrer');
      return;
    }
    window.open(`http://localhost:8080${resource.filepath}`, '_blank', 'noopener,noreferrer');
  };

  const canManageTopic = async (topic) => {
    const user = await getStudentTopicUser();
    return topic.userId === user.userId && topic.identify === 'student';
  };

  const currentFolderResources = normalizedResources.filter((item) => {
    if (item.type === 2) return false;
    if (resourceFolder === '__ALL__') return true;
    if (resourceFolder === '__ROOT__') return !item.folder;
    return item.folder === resourceFolder;
  });
  const attachmentResources = currentFolderResources.filter((item) => item.type === 0);
  const linkResources = currentFolderResources.filter((item) => item.type === 1);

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
            if (key === 'resource') loadResources();
            if (key === 'topic') loadTopics();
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

            <Tabs.TabPane tab={<span><FolderOpenOutlined /> 资料</span>} key="resource">
              <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <Select
                  style={{ width: 220 }}
                  value={resourceFolder}
                  onChange={setResourceFolder}
                  options={[
                    { value: '__ALL__', label: '全部资料' },
                    { value: '__ROOT__', label: '根目录' },
                    ...folderList.map((folder) => ({ value: folder, label: folder })),
                  ]}
                />
                <Space>
                  <Tag color="blue">学生仅可下载资料</Tag>
                </Space>
              </div>

              <div style={{ marginBottom: 16 }}>
                <Typography.Text strong style={{ display: 'block', marginBottom: 10 }}>文件夹</Typography.Text>
                {folderList.length === 0 ? (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无文件夹" />
                ) : (
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {folderList.map((folder) => {
                      const folderCount = normalizedResources.filter((item) => item.type !== 2 && item.folder === folder).length;
                      return (
                        <Card
                          key={folder}
                          size="small"
                          hoverable
                          style={{
                            width: 180,
                            borderColor: resourceFolder === folder ? '#2f69ff' : '#f0f0f0',
                          }}
                          onClick={() => setResourceFolder(folder)}
                        >
                          <Card.Meta
                            avatar={<FolderOpenOutlined style={{ color: '#2f69ff', fontSize: 20 }} />}
                            title={folder}
                            description={`资料 ${folderCount} 项`}
                          />
                        </Card>
                      );
                    })}
                  </div>
                )}
              </div>

              <Tabs defaultActiveKey="attachment">
                <Tabs.TabPane tab="附件资源" key="attachment">
                  {attachmentResources.length === 0 ? (
                    <Empty description="当前目录暂无附件资源" />
                  ) : (
                    <List
                      dataSource={attachmentResources}
                      renderItem={(item) => (
                        <List.Item
                          actions={[
                            <Button type="link" icon={<DownloadOutlined />} onClick={() => handleDownloadResource(item)}>下载</Button>,
                          ]}
                        >
                          <List.Item.Meta
                            avatar={<FileTextOutlined style={{ fontSize: 24, color: '#667eea' }} />}
                            title={item.displayName}
                            description={
                              <div>
                                <div>所在目录：{item.folder || '根目录'}</div>
                                <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>上传时间：{item.uploadTime}</div>
                              </div>
                            }
                          />
                        </List.Item>
                      )}
                    />
                  )}
                </Tabs.TabPane>
                <Tabs.TabPane tab="外链资源" key="link">
                  {linkResources.length === 0 ? (
                    <Empty description="当前目录暂无外链资源" />
                  ) : (
                    <List
                      dataSource={linkResources}
                      renderItem={(item) => (
                        <List.Item
                          actions={[
                            <Button type="link" icon={<LinkOutlined />} onClick={() => handleDownloadResource(item)}>打开链接</Button>,
                          ]}
                        >
                          <List.Item.Meta
                            avatar={<LinkOutlined style={{ fontSize: 24, color: '#52c41a' }} />}
                            title={item.displayName}
                            description={
                              <div>
                                <div style={{ wordBreak: 'break-all' }}>{item.filepath}</div>
                                <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>所在目录：{item.folder || '根目录'} · 添加时间：{item.uploadTime}</div>
                              </div>
                            }
                          />
                        </List.Item>
                      )}
                    />
                  )}
                </Tabs.TabPane>
              </Tabs>
            </Tabs.TabPane>

            <Tabs.TabPane tab={<span><MessageOutlined /> 话题</span>} key="topic">
              <div style={{ marginBottom: 16 }}>
                <Button type="primary" icon={<PlusOutlined />} disabled={discussionDisabled} onClick={() => openTopicModal()}>
                  发起新话题
                </Button>
                {discussionDisabled && <Tag color="orange" style={{ marginLeft: 12 }}>教师已禁止学生话题讨论</Tag>}
              </div>
              {topics.length === 0 ? <Empty description="暂无话题" /> : (
                <List dataSource={topics} renderItem={(topic) => {
                  const pinned = topic.content?.startsWith('[PIN]');
                  const menuItems = topic.identify === 'student' ? [
                    { key: 'edit', label: '编辑' },
                    { key: 'delete', label: '删除', danger: true },
                  ] : [];
                  return (
                    <List.Item actions={menuItems.length > 0 ? [
                      <Dropdown menu={{ items: menuItems, onClick: async ({ key }) => {
                        if (!(await canManageTopic(topic))) { message.error('只能操作自己发起的话题'); return; }
                        if (key === 'edit') openTopicModal(topic);
                        if (key === 'delete') handleDeleteTopic(topic);
                      } }}><Button type="text" icon={<MoreOutlined />} /></Dropdown>
                    ] : []}>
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

      <Modal
        title="提交作业"
        open={showSubmitModal}
        onOk={handleSubmitWork}
        onCancel={() => { setShowSubmitModal(false); setSubmitContent(''); setSubmitFiles([]); }}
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
          <Upload
            customRequest={handleUpload}
            maxCount={3}
            onRemove={(file) => setSubmitFiles((current) => current.filter((item) => item.uid !== file.uid))}
          >
            <Button icon={<PaperClipOutlined />}>上传文件</Button>
          </Upload>
          {submitFiles.length > 0 && (
            <div style={{ marginTop: '8px', color: '#52c41a' }}>已上传: {submitFiles.map((file) => file.name).join('、')}</div>
          )}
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
        footer={<Button type="primary" disabled={discussionDisabled} onClick={handleReplyTopic}>回复</Button>}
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
        <Input.TextArea rows={3} placeholder="写下回复" value={replyContent} disabled={discussionDisabled} onChange={e => setReplyContent(e.target.value)} style={{ marginTop: 12 }} />
        <Checkbox checked={anonymousReply} disabled={discussionDisabled} onChange={e => setAnonymousReply(e.target.checked)} style={{ marginTop: 8 }}>匿名回复</Checkbox>
      </Modal>
    </div>
  );
};

export default StudentDetail;
