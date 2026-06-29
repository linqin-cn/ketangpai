import React, { useState, useEffect } from 'react';
import { Button, Card, Col, Row, Modal, Input, message, Tag, Empty, Typography } from 'antd';
import { PlusOutlined, UserOutlined, LogoutOutlined, ReadOutlined } from '@ant-design/icons';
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
    </div>
  );
};

export default StudentDashboard;
