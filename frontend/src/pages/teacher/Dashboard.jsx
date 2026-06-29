import React, { useState, useEffect } from 'react';
import { Button, Card, Col, Row, Modal, Input, message, Tag, Empty, Typography, Dropdown, List } from 'antd';
import { PlusOutlined, UserOutlined, SettingOutlined, LogoutOutlined, TeamOutlined, MoreOutlined, MenuOutlined, HolderOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { isLoggedIn, getUser, clearUser } from '../../utils/auth';
import api from '../../api';

const gradients = [
  'linear-gradient(135deg, #1890ff, #69c0ff)',
  'linear-gradient(135deg, #52c41a, #95de64)',
  'linear-gradient(135deg, #faad14, #ffe58f)',
  'linear-gradient(135deg, #f5222d, #ff7875)',
  'linear-gradient(135deg, #722ed1, #b37feb)',
  'linear-gradient(135deg, #13c2c2, #5cdbd3)',
];

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [courseName, setCourseName] = useState('');
  const [courseDate, setCourseDate] = useState('2026年春季学期');
  const [editingCourse, setEditingCourse] = useState(null);
  const [editCourseName, setEditCourseName] = useState('');
  const [editCourseDate, setEditCourseDate] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [teacherId, setTeacherId] = useState('');
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archivedCourses, setArchivedCourses] = useState([]);
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [sortCourses, setSortCourses] = useState([]);
  const [draggingIndex, setDraggingIndex] = useState(null);

  useEffect(() => {
    if (!isLoggedIn() || getUser().identify !== 'teacher') {
      navigate('/teacher/login');
      return;
    }
    loadTeacherInfo();
    loadCourses();
    const handleAiActionCompleted = () => loadCourses();
    window.addEventListener('ktp:ai-action-completed', handleAiActionCompleted);
    return () => window.removeEventListener('ktp:ai-action-completed', handleAiActionCompleted);
  }, []);

  const loadTeacherInfo = async () => {
    try {
      const res = await api.post('/teacher/getTid', { phone: getUser().id });
      if (res.data.tid) setTeacherId(res.data.tid);
    } catch (err) { console.error(err); }
  };

  const loadCourses = async () => {
    try {
      const res = await api.post('/course/getCourseByTeacher', {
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
      const res = await api.post('/tc/findArchiveCourse', { phone: getUser().id });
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

  const handleCreate = async () => {
    if (!courseName) { message.warning('请输入课程名称'); return; }
    setLoading(true);
    try {
      const res = await api.post('/course/createCourse', {
        tid: teacherId,
        cname: courseName,
        cdate: courseDate,
      });
      if (res.data.msg === 'success') {
        message.success('课程创建成功');
        setShowCreateModal(false);
        setCourseName('');
        loadCourses();
      }
    } catch (err) {
      message.error('创建失败');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode) { message.warning('请输入课程邀请码'); return; }
    setLoading(true);
    try {
      const res = await api.post('/course/joinCourse', {
        invite: joinCode,
        tid: teacherId,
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
        };
        message.error(errors[res.data.msg] || '加入失败');
      }
    } catch (err) {
      message.error('加入失败');
    } finally {
      setLoading(false);
    }
  };

  const archiveTeacherView = async (course) => {
    const res = await api.post('/tc/archiveCourse', { tcid: course.tcid, archive: 1 });
    if (res.data === 'success') {
      message.success('已归档到教师端归档区');
      loadCourses();
    } else {
      message.error('归档失败');
    }
  };

  const archiveWholeCourse = async (course) => {
    const res = await api.post('/course/archiveCourse', { cid: course.cid, archive: 1 });
    if (res.data === 'success') {
      message.success('课程已全局归档');
      loadCourses();
    } else {
      message.error('归档失败');
    }
  };

  const handleArchiveCourse = (course) => {
    Modal.confirm({
      title: '归档课程',
      content: (
        <div>
          <p>请选择“{course.cname}”的归档方式。</p>
          <p style={{ marginBottom: 0, color: '#666' }}>归档自己仅影响教师端当前账号；归档全部会让学生端也进入归档列表且不能自行恢复。</p>
        </div>
      ),
      okText: '归档自己',
      cancelText: '取消',
      onOk: () => archiveTeacherView(course),
      footer: (_, { OkBtn, CancelBtn }) => (
        <>
          <CancelBtn />
          <Button onClick={() => Modal.destroyAll() || archiveWholeCourse(course)}>归档全部</Button>
          <OkBtn />
        </>
      ),
    });
  };

  const openEditCourseModal = (course) => {
    setEditingCourse(course);
    setEditCourseName(course.cname || '');
    setEditCourseDate(course.cdate || '');
    setShowEditModal(true);
  };

  const handleUpdateCourse = async () => {
    if (!editCourseName.trim()) {
      message.warning('请输入课程名称');
      return;
    }
    if (!editingCourse) return;
    setLoading(true);
    try {
      const res = await api.post('/course/updateCourse', {
        cid: editingCourse.cid,
        cname: editCourseName.trim(),
        cdate: editCourseDate.trim() || '2026年春季学期',
      });
      if (res.data === 'success') {
        message.success('课程已更新');
        setShowEditModal(false);
        setEditingCourse(null);
        loadCourses();
      } else {
        message.error('更新失败');
      }
    } catch (err) {
      message.error('更新失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = (course) => {
    Modal.confirm({
      title: '删除课程',
      content: `确定要删除“${course.cname}”吗？删除后需要重新输入邀请码才能加入。`,
      okText: '删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        const res = await api.post('/tc/deleteCourse', { tcid: course.tcid });
        if (res.data === 'success') {
          message.success('课程已删除');
          loadCourses();
        } else {
          message.error('删除失败');
        }
      },
    });
  };

  const handleRestoreArchivedCourse = async (course) => {
    const isGlobalArchived = Number(course.courseArchive) === 1;
    const res = isGlobalArchived
      ? await api.post('/course/archiveCourse', { cid: course.cid, tcid: course.tcid, archive: 0 })
      : await api.post('/tc/archiveCourse', { tcid: course.tcid, archive: 0 });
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
        const res = await api.post('/tc/deleteCourse', { tcid: course.tcid });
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
    const res = await api.post('/tc/updateSort', { tcids: sortCourses.map((course) => course.tcid) });
    if (res.data === 'success') {
      message.success('课程排序已保存');
      setShowSortModal(false);
      loadCourses();
    } else {
      message.error('排序保存失败');
    }
  };

  const handleCourseMenuClick = (key, course) => {
    if (key === 'edit') openEditCourseModal(course);
    if (key === 'archive') handleArchiveCourse(course);
    if (key === 'delete') handleDeleteCourse(course);
  };

  const menuItems = [
    { key: 'personal', icon: <UserOutlined />, label: '个人中心', onClick: () => navigate('/teacher/personal') },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: () => { clearUser(); navigate('/'); } },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{
        background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '64px', position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <TeamOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
          <span style={{ fontSize: '18px', fontWeight: 'bold' }}>课堂派 · 教师端</span>
        </div>
        <Dropdown menu={{ items: menuItems }} placement="bottomRight">
          <Button icon={<SettingOutlined />}>设置</Button>
        </Dropdown>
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
            <Col><Button icon={<PlusOutlined />} onClick={() => setShowJoinModal(true)}>加入课程</Button></Col>
            <Col><Button type="primary" icon={<PlusOutlined />} onClick={() => setShowCreateModal(true)}>创建课程</Button></Col>
          </Row>
        </div>

        {courses.length === 0 ? (
          <Empty description="暂无课程，请创建或加入课程" style={{ padding: '80px 0' }} />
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
                  onClick={() => navigate('/teacher/detail?id=' + course.cid)}
                >
                  <Card.Meta
                    title={course.cname}
                    description={
                      <div>
                        <div style={{ marginBottom: '4px' }}><Tag color="blue">{course.cdate}</Tag></div>
                        <div style={{ fontSize: '12px', color: '#999' }}>加课码: {course.invite}</div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <span style={{ fontSize: '12px', color: '#999' }}>教师: {course.tname}</span>
                          <Dropdown
                            trigger={['click']}
                            menu={{
                              items: [
                                { key: 'edit', label: '编辑' },
                                { key: 'archive', label: '归档' },
                                { key: 'delete', label: '删除课程', danger: true },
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

      <Modal title="创建课程" open={showCreateModal} onOk={handleCreate} onCancel={() => setShowCreateModal(false)} confirmLoading={loading}>
        <div style={{ padding: '8px 0' }}>
          <Input placeholder="课程名称" value={courseName} onChange={e => setCourseName(e.target.value)} style={{ marginBottom: '12px' }} />
          <Input placeholder="学期" value={courseDate} onChange={e => setCourseDate(e.target.value)} />
        </div>
      </Modal>

      <Modal title="加入课程" open={showJoinModal} onOk={handleJoin} onCancel={() => setShowJoinModal(false)} confirmLoading={loading}>
        <div style={{ padding: '8px 0' }}>
          <Input placeholder="请输入课程邀请码" value={joinCode} onChange={e => setJoinCode(e.target.value)} />
        </div>
      </Modal>

      <Modal title="编辑课程" open={showEditModal} onOk={handleUpdateCourse} onCancel={() => setShowEditModal(false)} confirmLoading={loading}>
        <div style={{ padding: '8px 0' }}>
          <Input placeholder="课程名称" value={editCourseName} onChange={e => setEditCourseName(e.target.value)} style={{ marginBottom: '12px' }} />
          <Input placeholder="学期" value={editCourseDate} onChange={e => setEditCourseDate(e.target.value)} />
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
                <Button type="link" onClick={() => handleRestoreArchivedCourse(course)}>恢复</Button>,
                <Button type="link" danger onClick={() => handleDeleteArchivedCourse(course)}>删除</Button>,
              ]}
            >
              <List.Item.Meta
                title={course.cname}
                description={`学期：${course.cdate || '-'} ｜ 加课码：${course.invite || '-'} ｜ 教师：${course.tname || '-'}${Number(course.courseArchive) === 1 ? ' ｜ 全局归档' : ''}`}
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
                description={`学期：${course.cdate || '-'} ｜ 加课码：${course.invite || '-'}`}
              />
            </List.Item>
          )}
        />
      </Modal>
    </div>
  );
};

export default TeacherDashboard;
