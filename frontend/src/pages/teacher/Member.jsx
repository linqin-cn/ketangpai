import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Empty, message } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { isLoggedIn } from '../../utils/auth';
import api from '../../api';

const TeacherMember = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cid = searchParams.get('id');
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!isLoggedIn()) { navigate('/teacher/login'); return; }
    loadMembers();
  }, [cid]);

  const loadMembers = async () => {
    try {
      const res = await api.post('/course/getCourseMember', { cid });
      setMembers(res.data || []);
    } catch (err) { console.error(err); }
  };

  const columns = [
    { title: '姓名', dataIndex: 'tname', key: 'name', render: (text, record) => text || record.sname },
    { title: '手机号', dataIndex: 'tphone', key: 'phone', render: (text, record) => text || record.snum },
    { title: '邮箱', dataIndex: 'semail', key: 'email' },
    { title: '角色', key: 'role', render: (_, record) => record.job === 0 ? '创建者' : record.sname ? '学生' : '教师' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{ background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', gap: '16px', height: '64px' }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>返回</Button>
        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>课程成员</span>
      </div>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px' }}>
        <Card>
          {members.length === 0 ? <Empty description="暂无成员" /> : (
            <Table dataSource={members} columns={columns} rowKey={(record) => record.tid || record.sid} />
          )}
        </Card>
      </div>
    </div>
  );
};

export default TeacherMember;
