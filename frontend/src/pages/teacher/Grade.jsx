import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Empty } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { isLoggedIn } from '../../utils/auth';
import api from '../../api';

const TeacherGrade = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cid = searchParams.get('id');
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    if (!isLoggedIn()) { navigate('/teacher/login'); return; }
    loadGrades();
  }, [cid]);

  const loadGrades = async () => {
    try {
      const res = await api.post('/course/getCourseGrade', { cid });
      setGrades(res.data || []);
    } catch (err) { console.error(err); }
  };

  const columns = [
    { title: '学号', dataIndex: 'snum', key: 'snum' },
    { title: '姓名', dataIndex: 'sname', key: 'sname' },
    { title: '总成绩', dataIndex: 'allsum', key: 'allsum', render: v => v || 0 },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{ background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', gap: '16px', height: '64px' }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>返回</Button>
        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>成绩管理</span>
      </div>
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '24px' }}>
        <Card>
          {grades.length === 0 ? <Empty description="暂无成绩数据" /> : (
            <Table dataSource={grades} columns={columns} rowKey="sid" />
          )}
        </Card>
      </div>
    </div>
  );
};

export default TeacherGrade;
