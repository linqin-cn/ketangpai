import React from 'react';
import { Button, Card, Col, Row, Space, Typography } from 'antd';
import { ArrowRightOutlined, BookOutlined, ReadOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at top left, rgba(83, 140, 255, 0.22), transparent 32%), linear-gradient(180deg, #f4f8ff 0%, #eef4ff 100%)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '-120px',
          right: '-80px',
          width: '320px',
          height: '320px',
          borderRadius: '50%',
          background: 'rgba(78, 125, 255, 0.12)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-140px',
          left: '-100px',
          width: '360px',
          height: '360px',
          borderRadius: '50%',
          background: 'rgba(120, 171, 255, 0.16)',
        }}
      />
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 24px 64px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '48px',
          }}
        >
          <Space size={12}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #3b82ff 0%, #6fa8ff 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 14px 28px rgba(59, 130, 255, 0.24)',
              }}
            >
              <BookOutlined style={{ fontSize: '22px', color: '#fff' }} />
            </div>
            <div>
              <div style={{ fontSize: '30px', fontWeight: 700, color: '#2c69ff', lineHeight: 1.2 }}>AI课堂派</div>
              <div style={{ color: '#7a8cb3', fontSize: '14px' }}>更高效的在线教学与课程协同平台</div>
            </div>
          </Space>
          <Space size={12}>
            <Button type="text" style={{ color: '#4d6db5' }}>帮助中心</Button>
            <Button type="text" style={{ color: '#4d6db5' }}>关于平台</Button>
          </Space>
        </div>

        <Row gutter={[40, 40]} align="middle">
          <Col xs={24} lg={13}>
            <div style={{ paddingRight: '10px' }}>
              <Typography.Text
                style={{
                  display: 'inline-block',
                  padding: '8px 14px',
                  background: 'rgba(58, 125, 255, 0.12)',
                  color: '#2f68ff',
                  borderRadius: '999px',
                  fontSize: '14px',
                  marginBottom: '20px',
                }}
              >
                教学管理 / 作业批改 / 课堂互动 一站完成
              </Typography.Text>
              <Typography.Title
                level={1}
                style={{
                  fontSize: '52px',
                  lineHeight: 1.18,
                  margin: '0 0 18px',
                  color: '#1d2b53',
                }}
              >
                让每一门课程
                <br />
                更像真正的课堂派
              </Typography.Title>
              <Typography.Paragraph
                style={{
                  fontSize: '17px',
                  lineHeight: 1.9,
                  color: '#60708f',
                  maxWidth: '560px',
                  marginBottom: '28px',
                }}
              >
                覆盖课程管理、作业发布、成员查看、成绩追踪等核心场景，使用更清晰的界面帮助教师和学生快速进入状态。
              </Typography.Paragraph>

              <Space size={16} wrap>
                <Button
                  type="primary"
                  size="large"
                  icon={<ReadOutlined />}
                  onClick={() => navigate('/student/login')}
                  style={{
                    height: '52px',
                    padding: '0 26px',
                    borderRadius: '14px',
                    fontSize: '16px',
                    background: '#2f69ff',
                    boxShadow: '0 14px 28px rgba(47, 105, 255, 0.24)',
                  }}
                >
                  学生登录
                </Button>
                <Button
                  size="large"
                  icon={<TeamOutlined />}
                  onClick={() => navigate('/teacher/login')}
                  style={{
                    height: '52px',
                    padding: '0 26px',
                    borderRadius: '14px',
                    fontSize: '16px',
                    color: '#2f69ff',
                    borderColor: '#b8ccff',
                    background: '#fff',
                  }}
                >
                  教师登录
                </Button>
              </Space>

              <Row gutter={[16, 16]} style={{ marginTop: '36px', maxWidth: '620px' }}>
                {[
                  ['课程管理', '快速创建课程并统一管理成员、邀请码和公告'],
                  ['作业批阅', '支持查看提交状态与批改结果，信息更集中'],
                  ['数据概览', '课程人数、提交情况、成绩趋势一屏掌握'],
                ].map(([title, desc]) => (
                  <Col xs={24} sm={12} lg={8} key={title}>
                    <Card
                      bordered={false}
                      style={{
                        borderRadius: '18px',
                        boxShadow: '0 12px 30px rgba(40, 84, 166, 0.08)',
                        height: '100%',
                      }}
                      bodyStyle={{ padding: '20px' }}
                    >
                      <div style={{ fontSize: '18px', fontWeight: 600, color: '#1f3c88', marginBottom: '10px' }}>{title}</div>
                      <div style={{ fontSize: '13px', lineHeight: 1.8, color: '#7382a2' }}>{desc}</div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          </Col>

          <Col xs={24} lg={11}>
            <div
              style={{
                position: 'relative',
                minHeight: '520px',
                borderRadius: '32px',
                background: 'linear-gradient(160deg, #3e80ff 0%, #87b5ff 100%)',
                boxShadow: '0 28px 64px rgba(45, 104, 255, 0.22)',
                overflow: 'hidden',
                padding: '32px',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 'auto -40px -70px auto',
                  width: '220px',
                  height: '220px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.14)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '40px',
                  right: '32px',
                  width: '82px',
                  height: '82px',
                  borderRadius: '24px',
                  background: 'rgba(255,255,255,0.18)',
                  backdropFilter: 'blur(8px)',
                }}
              />
              <Card
                bordered={false}
                style={{
                  borderRadius: '24px',
                  background: 'rgba(255,255,255,0.16)',
                  backdropFilter: 'blur(12px)',
                  boxShadow: 'none',
                  marginBottom: '24px',
                }}
                bodyStyle={{ padding: '24px' }}
              >
                <div style={{ color: '#eaf1ff', fontSize: '14px', marginBottom: '10px' }}>课程看板</div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: '28px', marginBottom: '20px' }}>软件工程 2026 春</div>
                <Row gutter={[12, 12]}>
                  {[
                    ['课程成员', '128'],
                    ['待批作业', '16'],
                    ['今日互动', '23'],
                  ].map(([label, value]) => (
                    <Col span={8} key={label}>
                      <div
                        style={{
                          borderRadius: '18px',
                          background: 'rgba(255,255,255,0.16)',
                          padding: '14px 12px',
                          textAlign: 'center',
                        }}
                      >
                        <div style={{ color: '#dce8ff', fontSize: '12px', marginBottom: '8px' }}>{label}</div>
                        <div style={{ color: '#fff', fontSize: '24px', fontWeight: 700 }}>{value}</div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </Card>

              <Card
                bordered={false}
                style={{
                  width: '78%',
                  borderRadius: '22px',
                  background: '#fff',
                  boxShadow: '0 18px 44px rgba(19, 73, 173, 0.18)',
                }}
                bodyStyle={{ padding: '22px' }}
              >
                <div style={{ color: '#2c3e66', fontWeight: 700, fontSize: '18px', marginBottom: '14px' }}>课堂活动</div>
                {[
                  ['发布作业', '距离截止 2 天'],
                  ['课堂讨论', '12 条新消息'],
                  ['成员管理', '新增 3 位学生'],
                ].map(([title, desc]) => (
                  <div
                    key={title}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 0',
                      borderBottom: '1px solid #edf2ff',
                    }}
                  >
                    <div>
                      <div style={{ color: '#22365c', fontWeight: 600 }}>{title}</div>
                      <div style={{ color: '#8492ae', fontSize: '13px', marginTop: '4px' }}>{desc}</div>
                    </div>
                    <ArrowRightOutlined style={{ color: '#9aa7c2' }} />
                  </div>
                ))}
              </Card>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default HomePage;
