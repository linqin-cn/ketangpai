import React, { useState } from 'react';
import { Button, Card, Col, Input, message, Row, Tabs } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined, BankOutlined, ReadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { setUser } from '../../utils/auth';
import api from '../../api';

const { TabPane } = Tabs;
const { Password } = Input;

const StudentLogin = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [snum, setSnum] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone || !password) {
      message.warning('请输入手机号和密码');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/student/login', {
        sPhone: phone,
        sPassword: password,
      });
      if (res.data.msg === 'ok') {
        message.success('登录成功');
        setUser(phone, 'student');
        navigate('/student');
      } else if (res.data.msg === 'errorPassword') {
        message.error('密码错误');
      } else if (res.data.msg === 'noStudent') {
        message.error('该用户不存在，请先注册');
      }
    } catch (err) {
      message.error('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!phone || !password || !name || !snum) {
      message.warning('请填写必要信息');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/student/register', {
        sPhone: phone,
        sPassword: password,
        sEmail: email,
        sName: name,
        sCollege: college,
        sNum: snum,
      });
      if (res.data.msg === 'ok') {
        message.success('注册成功，请登录');
        setActiveTab('login');
      } else if (res.data.msg === 'haveStudent') {
        message.error('该手机号已注册');
      }
    } catch (err) {
      message.error('注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <Card style={{ width: 450, borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <Button type="link" onClick={() => navigate('/')}>← 返回选择身份</Button>
          <h2 style={{ margin: '10px 0 0' }}><ReadOutlined /> 学生端</h2>
        </div>
        <Tabs activeKey={activeTab} onChange={setActiveTab} centered>
          <TabPane tab="登录" key="login">
            <div style={{ padding: '10px 0' }}>
              <Input size="large" placeholder="手机号" prefix={<UserOutlined />} 
                value={phone} onChange={e => setPhone(e.target.value)} style={{ marginBottom: '16px' }} />
              <Password size="large" placeholder="密码" prefix={<LockOutlined />}
                value={password} onChange={e => setPassword(e.target.value)} style={{ marginBottom: '16px' }} />
              <Button type="primary" size="large" block loading={loading} onClick={handleLogin}>登录</Button>
            </div>
          </TabPane>
          <TabPane tab="注册" key="register">
            <div style={{ padding: '10px 0' }}>
              <Input size="large" placeholder="手机号" prefix={<UserOutlined />}
                value={phone} onChange={e => setPhone(e.target.value)} style={{ marginBottom: '12px' }} />
              <Password size="large" placeholder="密码" prefix={<LockOutlined />}
                value={password} onChange={e => setPassword(e.target.value)} style={{ marginBottom: '12px' }} />
              <Input size="large" placeholder="学号" prefix={<IdcardOutlined />}
                value={snum} onChange={e => setSnum(e.target.value)} style={{ marginBottom: '12px' }} />
              <Input size="large" placeholder="姓名" prefix={<IdcardOutlined />}
                value={name} onChange={e => setName(e.target.value)} style={{ marginBottom: '12px' }} />
              <Input size="large" placeholder="电子邮箱" prefix={<MailOutlined />}
                value={email} onChange={e => setEmail(e.target.value)} style={{ marginBottom: '12px' }} />
              <Input size="large" placeholder="学院" prefix={<BankOutlined />}
                value={college} onChange={e => setCollege(e.target.value)} style={{ marginBottom: '16px' }} />
              <Button type="primary" size="large" block loading={loading} onClick={handleRegister}>注册</Button>
            </div>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default StudentLogin;
