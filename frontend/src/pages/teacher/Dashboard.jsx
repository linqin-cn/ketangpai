import React, { useState, useEffect } from 'react';
import { Button, Card, Col, Row, Modal, Input, message, Tag, Empty, Typography, Dropdown } from 'antd';
import { PlusOutlined, UserOutlined, SettingOutlined, LogoutOutlined, TeamOutlined } from '@ant-design/icons';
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
  const [courseName, setCourseName] = useState('');
  const [courseDate, setCourseDate] = useState('2026年春季学期');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [teacherId, setTeacherId] = useState('');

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
                        <div style={{ fontSize: '12px', color: '#999' }}>教师: {course.tname}</div>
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
    </div>
  );
};

export default TeacherDashboard;
