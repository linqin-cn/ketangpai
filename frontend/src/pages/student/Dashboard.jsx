import React, { useState, useEffect } from 'react';
import { Button, Card, Col, Row, Modal, Input, message, Tag, Empty, Typography, Dropdown, List } from 'antd';
import { PlusOutlined, UserOutlined, LogoutOutlined, ReadOutlined, MoreOutlined, MenuOutlined, HolderOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { isLoggedIn, getUser, clearUser } from '../../utils/auth';
import api from '../../api';

const gradients = [
  'linear-gradient(135deg, #667eea, #764ba2)',
  'linear-gradient(135deg, #52c41a, #95de64)',
  'linear-gradient(135deg, #faad14, #ffe58f)',
  'linear-gradient(135deg, #f5222d, #ff7875)',
  'linear-gradient(135deg, #722ed1, #b37feb)',
  'linear-gradient(135deg, #13c2c2, #5cdbd3)',
];

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archivedCourses, setArchivedCourses] = useState([]);
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [sortCourses, setSortCourses] = useState([]);
  const [draggingIndex, setDraggingIndex] = useState(null);

  useEffect(() => {
    if (!isLoggedIn() || getUser().identify !== 'student') {
      navigate('/student/login');
      return;
    }
    loadCourses();
    const handleAiActionCompleted = () => loadCourses();
    window.addEventListener('ktp:ai-action-completed', handleAiActionCompleted);
    return () => window.removeEventListener('ktp:ai-action-completed', handleAiActionCompleted);
  }, []);

  const loadCourses = async () => {
    try {
      const res = await api.post('/course/getCourseByStudent', {
        phone: getUser().id,
      });
      setCourses(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadArchivedCourses = async () => {
    setArchiveLoading(true);
    try {
      const res = await api.post('/sc/findArchiveCourse', { phone: getUser().id });
      setArchivedCourses(res.data || []);
    } catch (err) {
      message.error('归档课程加载失败');
    } finally {
      setArchiveLoading(false);
    }
  };

  const openArchiveModal = () => {
    setShowArchiveModal(true);
    loadArchivedCourses();
  };

  const openSortModal = () => {
    setSortCourses([...courses]);
    setShowSortModal(true);
  };

  const handleJoin = async () => {
    if (!joinCode) { message.warning('请输入课程邀请码'); return; }
    setLoading(true);
    try {
      const res = await api.post('/sc/addStudyCourse', {
        invite: joinCode,
        phone: getUser().id,
      });
      if (res.data.msg === 'success') {
        message.success('加入课程成功');
        setShowJoinModal(false);
        setJoinCode('');
        loadCourses();
      } else {
        const errors = {
          not_exist_error: '课程不存在',
          existed_error: '已加入该课程',
          illegal_error: '课程已归档',
        };
        message.error(errors[res.data.msg] || '加入失败');
      }
    } catch (err) {
      message.error('加入失败');
    } finally {
      setLoading(false);
    }
  };

  const handleArchiveCourse = (course) => {
    Modal.confirm({
      title: '归档课程',
      content: `确定要归档“${course.cname}”吗？归档后可在归档管理中恢复。`,
      okText: '归档',
      cancelText: '取消',
      onOk: async () => {
        const res = await api.post('/sc/archiveCourse', { scid: course.scid, archive: 1 });
        if (res.data === 'success') {
          message.success('课程已归档');
          loadCourses();
        } else {
          message.error('归档失败');
        }
      },
    });
  };

  const handleExitCourse = (course) => {
    Modal.confirm({
      title: '退出课程',
      content: `确定要退出“${course.cname}”吗？退出后需要重新输入邀请码才能加入。`,
      okText: '退出',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        const res = await api.post('/sc/deleteCourse', { scid: course.scid });
        if (res.data === 'success') {
          message.success('已退出课程');
          loadCourses();
        } else {
          message.error('退出失败');
        }
      },
    });
  };

  const handleRestoreArchivedCourse = async (course) => {
    const res = await api.post('/sc/archiveCourse', { scid: course.scid, archive: 0 });
    if (res.data === 'success') {
      message.success('课程已恢复');
      loadArchivedCourses();
      loadCourses();
    } else {
      message.error('恢复失败');
    }
  };

  const handleDeleteArchivedCourse = (course) => {
    Modal.confirm({
      title: '删除归档课程',
      content: `确定要删除“${course.cname}”吗？删除后需要重新输入邀请码才能加入。`,
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        const res = await api.post('/sc/deleteCourse', { scid: course.scid });
        if (res.data === 'success') {
          message.success('课程已删除');
          loadArchivedCourses();
          loadCourses();
        } else {
          message.error('删除失败');
        }
      },
    });
  };

  const filteredArchivedCourses = archivedCourses.filter((course) => {
    const keyword = archiveSearch.trim().toLowerCase();
    if (!keyword) return true;
    return [course.cname, course.cdate, course.invite, course.tname]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(keyword));
  });

  const moveSortCourse = (fromIndex, toIndex) => {
    if (fromIndex === null || fromIndex === toIndex) return;
    setSortCourses((current) => {
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
    setDraggingIndex(toIndex);
  };

  const handleApplySort = async () => {
    const res = await api.post('/sc/updateSort', { scids: sortCourses.map((course) => course.scid) });
    if (res.data === 'success') {
      message.success('课程排序已保存');
      setShowSortModal(false);
      loadCourses();
    } else {
      message.error('排序保存失败');
    }
  };

  const handleCourseMenuClick = (key, course) => {
    if (key === 'archive') handleArchiveCourse(course);
    if (key === 'exit') handleExitCourse(course);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{
        background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '64px', position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ReadOutlined style={{ fontSize: '24px', color: '#667eea' }} />
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>课堂派 · 学生端</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button icon={<PlusOutlined />} onClick={() => setShowJoinModal(true)}>加入课程</Button>
          <Button icon={<UserOutlined />} onClick={() => navigate('/student/personal')}>个人中心</Button>
          <Button icon={<LogoutOutlined />} onClick={() => { clearUser(); navigate('/'); }}>退出</Button>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: '24px', background: '#fff', padding: '16px 24px', borderRadius: '8px'
        }}>
          <Typography.Title level={4} style={{ margin: 0 }}>全部课程</Typography.Title>
          <Row gutter={12}>
            <Col><Button icon={<MenuOutlined />} onClick={openSortModal}>课程排序</Button></Col>
            <Col><Button onClick={openArchiveModal}>归档管理</Button></Col>
          </Row>
        </div>

        {courses.length === 0 ? (
          <Empty description="暂无课程，请输入邀请码加入课程" style={{ padding: '80px 0' }} />
        ) : (
          <Row gutter={[20, 20]}>
            {courses.map((course, index) => (
              <Col xs={24} sm={12} md={8} lg={6} key={course.cid}>
                <Card
                  hoverable
                  style={{ borderRadius: '12px', overflow: 'hidden' }}
                  cover={
                    <div style={{
                      height: '120px',
                      background: gradients[index % gradients.length],
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#fff', fontSize: '24px', fontWeight: 'bold'
                    }}>
                      {course.cname && course.cname.substring(0, 4)}
                    </div>
                  }
                  onClick={() => navigate('/student/detail?id=' + course.cid)}
                >
                  <Card.Meta
                    title={course.cname}
                    description={
                      <div>
                        <div style={{ marginBottom: '4px' }}><Tag color="blue">{course.cdate}</Tag></div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontSize: '12px', color: '#999' }}>教师: {course.tname}</span>
                          <Dropdown
                            trigger={['click']}
                            menu={{
                              items: [
                                { key: 'archive', label: '归档' },
                                { key: 'exit', label: '退课', danger: true },
                              ],
                              onClick: ({ key, domEvent }) => {
                                domEvent.stopPropagation();
                                handleCourseMenuClick(key, course);
                              },
                            }}
                          >
                            <Button
                              type="text"
                              shape="circle"
                              icon={<MoreOutlined />}
                              aria-label="课程操作"
                              onClick={(event) => event.stopPropagation()}
                            />
                          </Dropdown>
                        </div>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>

      <Modal
        title="加入课程"
        open={showJoinModal}
        onOk={handleJoin}
        onCancel={() => setShowJoinModal(false)}
        confirmLoading={loading}
      >
        <div style={{ padding: '8px 0' }}>
          <Input placeholder="请输入课程邀请码" value={joinCode} onChange={e => setJoinCode(e.target.value)} />
        </div>
      </Modal>

      <Modal
        title="归档管理"
        open={showArchiveModal}
        onCancel={() => setShowArchiveModal(false)}
        footer={<Button type="primary" onClick={() => setShowArchiveModal(false)}>确定</Button>}
        width={860}
      >
        <Input.Search
          placeholder="搜索归档课程"
          value={archiveSearch}
          onChange={(event) => setArchiveSearch(event.target.value)}
          style={{ marginBottom: 16, maxWidth: 320 }}
          allowClear
        />
        <List
          loading={archiveLoading}
          dataSource={filteredArchivedCourses}
          locale={{ emptyText: <Empty description="暂无归档课程" /> }}
          renderItem={(course) => (
            <List.Item
              actions={[
                Number(course.courseArchive) === 1 ? null : <Button type="link" onClick={() => handleRestoreArchivedCourse(course)}>恢复</Button>,
                <Button type="link" danger onClick={() => handleDeleteArchivedCourse(course)}>删除</Button>,
              ]}
            >
              <List.Item.Meta
                title={course.cname}
                description={`学期：${course.cdate || '-'} ｜ 加课码：${course.invite || '-'} ｜ 教师：${course.tname || '-'}${Number(course.courseArchive) === 1 ? ' ｜ 教师全局归档，需教师恢复' : ''}`}
              />
            </List.Item>
          )}
        />
      </Modal>

      <Modal
        title="课程排序"
        open={showSortModal}
        onOk={handleApplySort}
        onCancel={() => setShowSortModal(false)}
        okText="确定"
        cancelText="取消"
        width={720}
      >
        <List
          dataSource={sortCourses}
          locale={{ emptyText: <Empty description="暂无可排序课程" /> }}
          renderItem={(course, index) => (
            <List.Item
              draggable
              onDragStart={() => setDraggingIndex(index)}
              onDragOver={(event) => {
                event.preventDefault();
                moveSortCourse(draggingIndex, index);
              }}
              onDragEnd={() => setDraggingIndex(null)}
              style={{ cursor: 'grab', background: draggingIndex === index ? '#f5f8ff' : '#fff', padding: '12px 16px' }}
            >
              <List.Item.Meta
                avatar={<HolderOutlined style={{ color: '#1677ff', fontSize: 18 }} />}
                title={course.cname}
                description={`学期：${course.cdate || '-'} ｜ 教师：${course.tname || '-'}`}
              />
            </List.Item>
          )}
        />
      </Modal>
    </div>
  );
};

export default StudentDashboard;
