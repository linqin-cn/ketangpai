import React, { useState } from 'react';
import { Button, Card, Col, Input, Row, Space, Tabs, Typography, message } from 'antd';
import { ArrowLeftOutlined, BankOutlined, IdcardOutlined, LockOutlined, MailOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { setUser } from '../../utils/auth';
import api from '../../api';

const { TabPane } = Tabs;
const { Password } = Input;

const TeacherLogin = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [loading, setLoading] = useState(false);

  const heroFeatures = [
    ['课程创建更直观', '登录后即可创建课程、生成邀请码并管理班级'],
    ['作业批改更集中', '提交状态、得分与批注集中展示，减少来回切换'],
    ['公告与成员同步', '课程通知和成员信息在同一套界面中统一维护'],
  ];

  const handleLogin = async () => {
    if (!phone || !password) {
      message.warning('请输入手机号和密码');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/teacher/login', {
        tPhone: phone,
        tPassword: password,
      });
      if (res.data.msg === 'ok') {
        message.success('登录成功');
        setUser(phone, 'teacher');
        navigate('/teacher');
      } else if (res.data.msg === 'errorPassword') {
        message.error('密码错误');
      } else if (res.data.msg === 'noTeacher') {
        message.error('该用户不存在，请先注册');
      }
    } catch (err) {
      message.error('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!phone || !password || !name) {
      message.warning('请填写必要信息');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/teacher/register', {
        tPhone: phone,
        tPassword: password,
        tEmail: email,
        tName: name,
        tCollege: college,
      });
      if (res.data.msg === 'ok') {
        message.success('注册成功，请登录');
        setActiveTab('login');
      } else if (res.data.msg === 'haveTeacher') {
        message.error('该手机号已注册');
      }
    } catch (err) {
      message.error('注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top left, rgba(77, 148, 255, 0.22), transparent 28%), linear-gradient(180deg, #f4f8ff 0%, #eef4ff 100%)',
      }}
    >
      <div style={{ maxWidth: '1220px', margin: '0 auto', padding: '32px 24px 40px' }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/')}
          style={{ color: '#4f6fae', marginBottom: '28px', paddingInline: 0 }}
        >
          返回首页
        </Button>

        <Row gutter={[40, 40]} align="middle">
          <Col xs={24} lg={13}>
            <div style={{ paddingRight: '12px' }}>
              <Space size={12} style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, #2f69ff 0%, #76a9ff 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 12px 28px rgba(47, 105, 255, 0.24)',
                  }}
                >
                  <TeamOutlined style={{ color: '#fff', fontSize: '22px' }} />
                </div>
                <div>
                  <div style={{ fontSize: '30px', fontWeight: 700, color: '#2a66ff', lineHeight: 1.2 }}>AI课堂派</div>
                  <div style={{ color: '#7a8cb3', fontSize: '14px' }}>教师端登录</div>
                </div>
              </Space>

              <Typography.Title level={1} style={{ fontSize: '48px', lineHeight: 1.18, color: '#1d2b53', marginBottom: '18px' }}>
                面向课堂教学流程
                <br />
                重新组织登录体验
              </Typography.Title>
              <Typography.Paragraph
                style={{
                  color: '#60708f',
                  fontSize: '17px',
                  lineHeight: 1.9,
                  maxWidth: '560px',
                  marginBottom: '28px',
                }}
              >
                参考课堂派官网的结构与色彩节奏，强化品牌信息、课程管理能力和登录入口层次，让教师端看起来更像一套完整的教学系统。
              </Typography.Paragraph>

              <Row gutter={[16, 16]} style={{ maxWidth: '620px' }}>
                {heroFeatures.map(([title, desc], index) => (
                  <Col xs={24} sm={12} key={title}>
                    <Card
                      bordered={false}
                      style={{
                        height: '100%',
                        borderRadius: '20px',
                        boxShadow: '0 16px 40px rgba(43, 82, 168, 0.08)',
                      }}
                      bodyStyle={{ padding: '22px' }}
                    >
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '12px',
                          background: 'rgba(47, 105, 255, 0.12)',
                          color: '#2f69ff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          marginBottom: '14px',
                        }}
                      >
                        0{index + 1}
                      </div>
                      <div style={{ color: '#203764', fontWeight: 700, fontSize: '18px', marginBottom: '8px' }}>{title}</div>
                      <div style={{ color: '#7c8aa8', lineHeight: 1.8, fontSize: '13px' }}>{desc}</div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          </Col>

          <Col xs={24} lg={11}>
            <div
              style={{
                maxWidth: '460px',
                margin: '0 auto',
                padding: '18px',
                borderRadius: '32px',
                background: 'rgba(255,255,255,0.56)',
                boxShadow: '0 24px 64px rgba(34, 76, 159, 0.12)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <Card
                bordered={false}
                style={{ borderRadius: '26px', boxShadow: 'none' }}
                bodyStyle={{ padding: '30px 30px 26px' }}
              >
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: '#203764', marginBottom: '8px' }}>欢迎进入教师端</div>
                  <div style={{ color: '#8794af', fontSize: '14px' }}>登录后即可创建课程、发布作业和完成批改</div>
                </div>

                <Tabs activeKey={activeTab} onChange={setActiveTab} centered>
                  <TabPane tab="账号登录" key="login">
                    <div style={{ paddingTop: '8px' }}>
                      <Input
                        size="large"
                        placeholder="请输入手机号"
                        prefix={<UserOutlined style={{ color: '#9dafd0' }} />}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ marginBottom: '16px', height: '48px', borderRadius: '12px' }}
                      />
                      <Password
                        size="large"
                        placeholder="请输入密码"
                        prefix={<LockOutlined style={{ color: '#9dafd0' }} />}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ marginBottom: '12px', height: '48px', borderRadius: '12px' }}
                      />
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          color: '#8a97b3',
                          fontSize: '13px',
                          marginBottom: '20px',
                        }}
                      >
                        <span>建议使用教师注册手机号登录</span>
                        <span style={{ color: '#2f69ff', cursor: 'pointer' }} onClick={() => setActiveTab('register')}>
                          去注册
                        </span>
                      </div>
                      <Button
                        type="primary"
                        size="large"
                        block
                        loading={loading}
                        onClick={handleLogin}
                        style={{
                          height: '50px',
                          borderRadius: '14px',
                          fontSize: '16px',
                          background: '#2f69ff',
                          boxShadow: '0 14px 28px rgba(47, 105, 255, 0.24)',
                        }}
                      >
                        登录教师端
                      </Button>
                    </div>
                  </TabPane>
                  <TabPane tab="快速注册" key="register">
                    <div style={{ paddingTop: '8px' }}>
                      <Input
                        size="large"
                        placeholder="手机号"
                        prefix={<UserOutlined style={{ color: '#9dafd0' }} />}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ marginBottom: '12px', height: '46px', borderRadius: '12px' }}
                      />
                      <Password
                        size="large"
                        placeholder="密码"
                        prefix={<LockOutlined style={{ color: '#9dafd0' }} />}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ marginBottom: '12px', height: '46px', borderRadius: '12px' }}
                      />
                      <Input
                        size="large"
                        placeholder="姓名"
                        prefix={<IdcardOutlined style={{ color: '#9dafd0' }} />}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={{ marginBottom: '12px', height: '46px', borderRadius: '12px' }}
                      />
                      <Input
                        size="large"
                        placeholder="电子邮箱"
                        prefix={<MailOutlined style={{ color: '#9dafd0' }} />}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={{ marginBottom: '12px', height: '46px', borderRadius: '12px' }}
                      />
                      <Input
                        size="large"
                        placeholder="学院"
                        prefix={<BankOutlined style={{ color: '#9dafd0' }} />}
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        style={{ marginBottom: '20px', height: '46px', borderRadius: '12px' }}
                      />
                      <Button
                        type="primary"
                        size="large"
                        block
                        loading={loading}
                        onClick={handleRegister}
                        style={{
                          height: '50px',
                          borderRadius: '14px',
                          fontSize: '16px',
                          background: '#2f69ff',
                          boxShadow: '0 14px 28px rgba(47, 105, 255, 0.24)',
                        }}
                      >
                        创建教师账号
                      </Button>
                    </div>
                  </TabPane>
                </Tabs>
              </Card>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default TeacherLogin;
