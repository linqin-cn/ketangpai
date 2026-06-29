package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.Course;
import com.ktp.entity.Student;
import com.ktp.entity.StudyCourse;
import com.ktp.mapper.CourseMapper;
import com.ktp.mapper.StudentMapper;
import com.ktp.mapper.StudyCourseMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.io.Serializable;
import java.util.*;

@RestController
@RequestMapping("/sc")
@CrossOrigin
public class StudyController {

    @Autowired private StudyCourseMapper studyCourseMapper;
    @Autowired private StudentMapper studentMapper;
    @Autowired private CourseMapper courseMapper;

    @PostMapping("/addStudyCourse")
    public Map<String, Object> addStudyCourse(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        String invite = info.get("invite");
        var course = courseMapper.findByInvite(invite);
        if (course == null) {
            result.put("msg", "not_exist_error");
            return result;
        }
        if (course.getArchive() != 0) {
            result.put("msg", "illegal_error");
            return result;
        }
        String sid = info.get("sid");
        if (sid == null || sid.isEmpty()) {
            String phone = info.get("phone");
            if (phone != null) {
                QueryWrapper<Student> wrapper = new QueryWrapper<>();
                wrapper.eq("sphone", phone);
                Student student = studentMapper.selectOne(wrapper);
                if (student != null) sid = student.getSid();
            }
        }
        if (sid == null || sid.isEmpty()) {
            result.put("msg", "student_not_found");
            return result;
        }
        if (studyCourseMapper.findByCidAndSid(course.getCid(), sid) != null) {
            result.put("msg", "existed_error");
            return result;
        }
        StudyCourse sc = new StudyCourse();
        sc.setScid(String.valueOf(System.nanoTime()));
        sc.setCid(course.getCid());
        sc.setSid(sid);
        sc.setGrade(0f);
        sc.setSort(studyCourseMapper.sizeBySid(sid) + 1);
        sc.setSarchive(0);
        studyCourseMapper.insert(sc);
        // 更新课程人数
        course.setCnum(course.getCnum() + 1);
        courseMapper.updateById(course);
        result.put("msg", "success");
        return result;
    }

    @PostMapping("/archiveCourse")
    public String archiveCourse(@RequestBody Map<String, Object> info) {
        StudyCourse sc = studyCourseMapper.selectById((Serializable) info.get("scid"));
        if (sc == null) return "failed";
        sc.setSarchive((Integer) info.get("archive"));
        return studyCourseMapper.updateById(sc) >= 1 ? "success" : "failed";
    }

    @PostMapping("/deleteCourse")
    public String deleteCourse(@RequestBody Map<String, String> info) {
        StudyCourse sc = studyCourseMapper.selectById((Serializable) info.get("scid"));
        if (sc != null) {
            studyCourseMapper.deleteById((Serializable) info.get("scid"));
            // 更新课程人数
            Course course = courseMapper.selectById(sc.getCid());
            if (course != null && course.getCnum() > 0) {
                course.setCnum(course.getCnum() - 1);
                courseMapper.updateById(course);
            }
            return "success";
        }
        return "failed";
    }

    @PostMapping("/findArchiveCourse")
    public List<Map<String, Object>> findArchiveCourse(@RequestBody Map<String, String> info) {
        QueryWrapper<Student> wrapper = new QueryWrapper<>();
        wrapper.eq("sphone", info.get("phone"));
        Student student = studentMapper.selectOne(wrapper);
        if (student == null) return new ArrayList<>();
        return studyCourseMapper.selectArchiveCourse(student.getSid());
    }

    @PostMapping("/updateSort")
    public String updateSort(@RequestBody Map<String, Object> info) {
        Object idsObject = info.get("scids");
        if (!(idsObject instanceof List<?> ids)) return "failed";
        for (int i = 0; i < ids.size(); i++) {
            StudyCourse sc = studyCourseMapper.selectById((Serializable) String.valueOf(ids.get(i)));
            if (sc != null) {
                sc.setSort(i);
                studyCourseMapper.updateById(sc);
            }
        }
        return "success";
    }
}
