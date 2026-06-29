import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import AiAssistant from './components/AiAssistant';

import HomePage from './pages/HomePage';
import TeacherLogin from './pages/teacher/Login';
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherDetail from './pages/teacher/Detail';
import TeacherMember from './pages/teacher/Member';
import TeacherPersonal from './pages/teacher/Personal';
import TeacherGrade from './pages/teacher/Grade';

import StudentLogin from './pages/student/Login';
import StudentDashboard from './pages/student/Dashboard';
import StudentDetail from './pages/student/Detail';
import StudentMember from './pages/student/Member';
import StudentPersonal from './pages/student/Personal';
import StudentGrade from './pages/student/Grade';

function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/teacher/login" element={<TeacherLogin />} />
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/detail" element={<TeacherDetail />} />
          <Route path="/teacher/member" element={<TeacherMember />} />
          <Route path="/teacher/personal" element={<TeacherPersonal />} />
          <Route path="/teacher/grade" element={<TeacherGrade />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/detail" element={<StudentDetail />} />
          <Route path="/student/member" element={<StudentMember />} />
          <Route path="/student/personal" element={<StudentPersonal />} />
          <Route path="/student/grade" element={<StudentGrade />} />
        </Routes>
        <AiAssistant />
      </Router>
    </ConfigProvider>
  );
}

export default App;
