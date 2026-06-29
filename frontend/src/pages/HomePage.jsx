import React from 'react';
import { Button, Row, Col, Typography } from 'antd';
import { UserOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '16px',
        padding: '60px 80px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        textAlign: 'center'
      }}>
        <Typography.Title level={1} style={{ marginBottom: '16px', color: '#333' }}>
          课堂派
        </Typography.Title>
        <Typography.Text type="secondary" style={{ fontSize: '16px', display: 'block', marginBottom: '40px' }}>
          在线课堂管理平台
        </Typography.Text>
        <Row gutter={[24, 24]} justify="center">
          <Col>
            <Button 
              type="primary" 
              size="large" 
              icon={<UserOutlined />}
              style={{ 
                width: '200px', height: '80px', fontSize: '18px',
                borderRadius: '12px'
              }}
              onClick={() => navigate('/student/login')}
            >
              我是学生
            </Button>
          </Col>
          <Col>
            <Button 
              type="primary" 
              size="large" 
              icon={<TeamOutlined />}
              style={{ 
                width: '200px', height: '80px', fontSize: '18px',
                borderRadius: '12px',
                background: '#52c41a', borderColor: '#52c41a'
              }}
              onClick={() => navigate('/teacher/login')}
            >
              我是教师
            </Button>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default HomePage;
