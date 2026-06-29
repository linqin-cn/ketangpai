package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.*;
import com.ktp.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.io.Serializable;

@RestController
@RequestMapping("/course")
@CrossOrigin
public class CourseController {

    @Autowired private CourseMapper courseMapper;
    @Autowired private TeacherMapper teacherMapper;
    @Autowired private StudentMapper studentMapper;
    @Autowired private TeachCourseMapper teachCourseMapper;
    @Autowired private StudyCourseMapper studyCourseMapper;

    @PostMapping("/createCourse")
    public Map<String, Object> createCourse(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        Course course = new Course();
        String cid = String.valueOf(System.currentTimeMillis());
        course.setCid(cid);
        course.setTid(info.get("tid"));
        course.setCname(info.get("cname"));
        course.setCdate(info.get("cdate"));
        course.setCnum(0);
        course.setArchive(0);
        // 生成8位邀请码
        String invite = generateInviteCode(8);
        course.setInvite(invite);
        courseMapper.insert(course);

        // 创建教师-课程关系
        TeachCourse tc = new TeachCourse();
        tc.setTcid(String.valueOf(System.nanoTime()));
        tc.setCid(cid);
        tc.setTid(info.get("tid"));
        tc.setJob(0);
        tc.setTarchive(0);
        tc.setTsort(teachCourseMapper.sizeByTid(info.get("tid")));
        teachCourseMapper.insert(tc);

        result.put("msg", "success");
        result.put("cid", cid);
        return result;
    }

    @PostMapping("/joinCourse")
    public Map<String, Object> joinCourse(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        String invite = info.get("invite");
        Course course = courseMapper.findByInvite(invite);
        if (course == null) {
            result.put("msg", "not_exist_error");
            return result;
        }
        if (course.getArchive() != 0) {
            result.put("msg", "illegal_error");
            return result;
        }
        String tid = info.get("tid");
        if (teachCourseMapper.findByCidAndTid(course.getCid(), tid) != null) {
            result.put("msg", "existed_error");
            return result;
        }
        TeachCourse tc = new TeachCourse();
        tc.setTcid(String.valueOf(System.nanoTime()));
        tc.setCid(course.getCid());
        tc.setTid(tid);
        tc.setJob(1);
        tc.setTarchive(0);
        tc.setTsort(teachCourseMapper.sizeByTid(tid) + 1);
        teachCourseMapper.insert(tc);
        result.put("msg", "success");
        return result;
    }

    @PostMapping("/getCourseByTeacher")
    public List<Map<String, Object>> getTeacherCourse(@RequestBody Map<String, String> info) {
        QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
        wrapper.eq("tphone", info.get("phone"));
        Teacher teacher = teacherMapper.selectOne(wrapper);
        if (teacher == null) return new ArrayList<>();
        return courseMapper.getCourseByTeacher(teacher.getTid());
    }

    @PostMapping("/getCourseByStudent")
    public List<Map<String, Object>> getStudentCourse(@RequestBody Map<String, String> info) {
        QueryWrapper<Student> wrapper = new QueryWrapper<>();
        wrapper.eq("sphone", info.get("phone"));
        Student student = studentMapper.selectOne(wrapper);
        if (student == null) return new ArrayList<>();
        return courseMapper.getCourseByStudent(student.getSid());
    }

    @PostMapping("/getOneCourse")
    public Map<String, Object> getOneCourse(@RequestBody Map<String, String> info) {
        Course course = courseMapper.selectById((Serializable) info.get("id"));
        Map<String, Object> result = new HashMap<>();
        if (course != null) {
            result.put("cid", course.getCid());
            result.put("tid", course.getTid());
            result.put("cname", course.getCname());
            result.put("cdate", course.getCdate());
            // 实时计算课程人数
            List<Map<String, Object>> teachers = courseMapper.getCourseTeachers(course.getCid());
            List<Map<String, Object>> students = courseMapper.getCourseStudents(course.getCid());
            result.put("cnum", teachers.size() + students.size());
            result.put("invite", course.getInvite());
            result.put("archive", course.getArchive());
        }
        return result;
    }

    @PostMapping("/getCourseMember")
    public List<Map<String, Object>> getCourseMember(@RequestBody Map<String, String> info) {
        List<Map<String, Object>> members = new ArrayList<>();
        members.addAll(courseMapper.getCourseTeachers(info.get("cid")));
        members.addAll(courseMapper.getCourseStudents(info.get("cid")));
        return members;
    }

    @PostMapping("/getCourseStudent")
    public List<Map<String, Object>> getCourseStudent(@RequestBody Map<String, String> info) {
        return courseMapper.getCourseStudents(info.get("cid"));
    }

    @PostMapping("/getCourseGrade")
    public List<Map<String, Object>> getCourseGrade(@RequestBody Map<String, String> info) {
        return courseMapper.getCourseGrade(info.get("cid"));
    }

    @PostMapping("/updateCourse")
    public String updateCourse(@RequestBody Map<String, String> info) {
        return courseMapper.updateCourse(info.get("cid"), info.get("cname"), info.get("cdate")) >= 1 ? "success" : "failed";
    }

    @PostMapping("/archiveCourse")
    public String archiveCourse(@RequestBody Map<String, Object> info) {
        String cid = (String) info.get("cid");
        Integer archive = (Integer) info.get("archive");
        if (archive == 0) {
            // 恢复时同时恢复tc
            String tcid = (String) info.get("tcid");
            if (tcid != null) {
                TeachCourse tc = teachCourseMapper.selectById(tcid);
                if (tc != null) {
                    tc.setTarchive(0);
                    teachCourseMapper.updateById(tc);
                }
            }
        }
        return courseMapper.archiveCourse(cid, archive) >= 1 ? "success" : "failed";
    }

    private String generateInviteCode(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        Random random = new Random();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }
}
