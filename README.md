# 课堂派 (KetangPai) - 在线课堂管理平台

一个仿课堂派的在线课堂管理系统，基于 Spring Boot 3 + React + Ant Design 构建。

## 技术栈

### 后端
- **Spring Boot 3.2.5** - Web 框架
- **MyBatis-Plus 3.5.5** - ORM 框架
- **MySQL** - 数据库
- **Lombok** - 简化代码
- **Hutool** - 工具库（MD5 加密等）

### 前端
- **React 18** - UI 框架
- **Ant Design 5** - 组件库
- **React Router 6** - 路由
- **Vite** - 构建工具
- **Axios** - HTTP 客户端

## 功能模块

### 教师端
- ✅ 教师注册/登录
- ✅ 创建课程
- ✅ 加入课程（输入邀请码）
- ✅ 课程管理（查看、编辑、归档）
- ✅ 发布作业（标题、内容、截止日期、分值）
- ✅ 作业批改（评分、评语）
- ✅ 发布公告
- ✅ 课程成员管理
- ✅ 成绩查看
- ✅ 个人中心

### 学生端
- ✅ 学生注册/登录
- ✅ 加入课程（输入邀请码）
- ✅ 查看课程列表
- ✅ 查看作业列表
- ✅ 提交作业（文字 + 文件上传）
- ✅ 查看成绩和批改意见
- ✅ 查看公告
- ✅ 课程成员查看
- ✅ 个人中心

## 项目结构

`
ktp/
├── backend/                    # 后端 Spring Boot 项目
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/ktp/
│       │   ├── KtpApplication.java      # 启动类
│       │   ├── config/                   # 配置类
│       │   ├── controller/               # 控制器
│       │   ├── entity/                   # 实体类
│       │   └── mapper/                   # MyBatis Mapper
│       └── resources/
│           ├── application.yml           # 配置文件
│           └── sql/init.sql              # 数据库初始化脚本
├── frontend/                   # 前端 React 项目
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                       # 路由配置
│       ├── api/index.js                  # API 封装
│       ├── pages/                        # 页面组件
│       │   ├── teacher/                  # 教师端页面
│       │   └── student/                  # 学生端页面
│       └── utils/auth.js                 # 认证工具
└── README.md
`

## 快速开始

### 1. 数据库初始化

确保 MySQL 已安装并运行，然后执行：

`sql
-- 创建数据库并初始化表结构
source backend/src/main/resources/sql/init.sql
`

或在 MySQL 客户端中运行 init.sql 文件。

### 2. 修改数据库配置

编辑 ackend/src/main/resources/application.yml，修改数据库连接信息：

`yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/ktp?serverTimezone=Asia/Shanghai
    username: root
    password: 123456  # 改为你的密码
`

### 3. 启动后端

`ash
cd backend
mvn spring-boot:run
`

后端将运行在 http://localhost:8080

### 4. 启动前端

`ash
cd frontend
npm install
npm run dev
`

前端将运行在 http://localhost:3000

### 5. 访问系统

打开浏览器访问 http://localhost:3000，选择身份（教师/学生）进行注册和登录。

## API 接口

| 路径 | 方法 | 说明 |
|------|------|------|
| /teacher/register | POST | 教师注册 |
| /teacher/login | POST | 教师登录 |
| /teacher/getInfo | POST | 获取教师信息 |
| /teacher/update | POST | 更新教师信息 |
| /teacher/getTid | POST | 获取教师ID |
| /student/register | POST | 学生注册 |
| /student/login | POST | 学生登录 |
| /student/getInfo | POST | 获取学生信息 |
| /student/update | POST | 更新学生信息 |
| /course/createCourse | POST | 创建课程 |
| /course/joinCourse | POST | 教师加入课程 |
| /course/getCourseByTeacher | POST | 获取教师课程列表 |
| /course/getCourseByStudent | POST | 获取学生课程列表 |
| /course/getOneCourse | POST | 获取课程详情 |
| /course/getCourseMember | POST | 获取课程成员 |
| /course/getCourseGrade | POST | 获取课程成绩 |
| /course/updateCourse | POST | 更新课程信息 |
| /course/archiveCourse | POST | 归档课程 |
| /sc/addStudyCourse | POST | 学生加入课程 |
| /sc/archiveCourse | POST | 学生归档课程 |
| /twork/insert | POST | 发布作业 |
| /twork/delete | POST | 删除作业 |
| /twork/findWorksForTeacher | POST | 教师查看作业列表 |
| /twork/findWorksForStudent | POST | 学生查看作业列表 |
| /swork/insert | POST | 学生提交作业 |
| /swork/getAnswers | POST | 获取作业提交列表 |
| /swork/updateScore | POST | 更新作业分数 |
| /swork/updateCorrection | POST | 更新批改意见 |
| /message/insert | POST | 发布公告 |
| /message/getMessageListForTeacher | POST | 教师查看公告 |
| /message/getMessageListForStudent | POST | 学生查看公告 |
| /upload/file | POST | 上传文件 |
