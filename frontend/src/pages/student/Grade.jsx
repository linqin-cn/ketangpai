import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Button, Empty } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { isLoggedIn, getUser } from '../../utils/auth';
import api from '../../api';

const StudentGrade = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cid = searchParams.get('id');
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    if (!isLoggedIn()) { navigate('/student/login'); return; }
    loadGrades();
  }, [cid]);

  const loadGrades = async () => {
    try {
      const res = await api.post('/course/getCourseGrade', { cid });
      setGrades(res.data || []);
    } catch (err) { console.error(err); }
  };

  // 找到当前学生的成绩
  const myGrade = grades.find(g => {
    // 需要通过手机号匹配
    return false; // 简化处理
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <div style={{ background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', gap: '16px', height: '64px' }}>
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>返回</Button>
        <span style={{ fontSize: '18px', fontWeight: 'bold' }}>成绩查询</span>
      </div>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '24px' }}>
        <Card>
          {grades.length === 0 ? <Empty description="暂无成绩数据" /> : (
            <div>
              {grades.map((item, index) => (
                <Card key={index} size="small" style={{ marginBottom: '12px' }}>
                  <Descriptions column={2}>
                    <Descriptions.Item label="学号">{item.snum}</Descriptions.Item>
                    <Descriptions.Item label="姓名">{item.sname}</Descriptions.Item>
                    <Descriptions.Item label="总成绩">{item.allsum || 0}</Descriptions.Item>
                  </Descriptions>
                </Card>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default StudentGrade;
