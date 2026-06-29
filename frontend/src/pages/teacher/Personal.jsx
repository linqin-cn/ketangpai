import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Button, Input, message, Avatar, Upload } from 'antd';
import { ArrowLeftOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { isLoggedIn, getUser } from '../../utils/auth';
import api from '../../api';

const TeacherPersonal = () => {
  const navigate = useNavigate();
  const [info, setInfo] = useState({});
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!isLoggedIn()) { navigate('/teacher/login'); return; }
    loadInfo();
  }, []);

  const loadInfo = async () => {
    try {
      const res = await api.post('/teacher/getInfo', { phone: getUser().id });
      setInfo(res.data);
      setForm(res.data);
    } catch (err) { console.error(err); }
  };

  const handleSave = async () => {
    try {
      await api.post('/teacher/update', { ...form, tphone: getUser().id });
      message.success('更新成功');
      setEditing(false);
      loadInfo();
    } catch (err) {
      message.error('更新失败');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{ background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', gap: '16px', height: '64px' }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/teacher')}>返回</Button>
        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>个人中心</span>
      </div>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
        <Card>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <Avatar size={80} icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
            <h2>{info.tname}</h2>
          </div>
          <Descriptions bordered column={1}>
            <Descriptions.Item label="手机号">{info.tphone}</Descriptions.Item>
            <Descriptions.Item label="邮箱">
              {editing ? <Input value={form.temail} onChange={e => setForm({...form, temail: e.target.value})} /> : info.temail}
            </Descriptions.Item>
            <Descriptions.Item label="姓名">
              {editing ? <Input value={form.tname} onChange={e => setForm({...form, tname: e.target.value})} /> : info.tname}
            </Descriptions.Item>
            <Descriptions.Item label="学院">
              {editing ? <Input value={form.tcollege} onChange={e => setForm({...form, tcollege: e.target.value})} /> : info.tcollege}
            </Descriptions.Item>
          </Descriptions>
          <div style={{ marginTop: '16px', textAlign: 'center' }}>
            {editing ? (
              <>
                <Button type="primary" onClick={handleSave} style={{ marginRight: '8px' }}>保存</Button>
                <Button onClick={() => { setEditing(false); setForm(info); }}>取消</Button>
              </>
            ) : (
              <Button onClick={() => setEditing(true)}>编辑信息</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TeacherPersonal;
