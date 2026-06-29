package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.Course;
import com.ktp.entity.StudyCourse;
import com.ktp.entity.TeachCourse;
import com.ktp.entity.Teacher;
import com.ktp.mapper.CourseMapper;
import com.ktp.mapper.StudyCourseMapper;
import com.ktp.mapper.TeachCourseMapper;
import com.ktp.mapper.TeacherMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.io.Serializable;

@RestController
@RequestMapping("/tc")
@CrossOrigin
public class TeachCourseController {

    @Autowired private TeachCourseMapper teachCourseMapper;
    @Autowired private CourseMapper courseMapper;
    @Autowired private TeacherMapper teacherMapper;
    @Autowired private StudyCourseMapper studyCourseMapper;

    @PostMapping("/findArchiveCourse")
    public List<Map<String, Object>> findArchiveCourse(@RequestBody Map<String, String> info) {
        QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
        wrapper.eq("tphone", info.get("phone"));
        Teacher teacher = teacherMapper.selectOne(wrapper);
        if (teacher == null) return new ArrayList<>();
        return teachCourseMapper.selectArchiveCourse(teacher.getTid());
    }

    @PostMapping("/archiveCourse")
    public String archiveCourse(@RequestBody Map<String, Object> info) {
        TeachCourse tc = teachCourseMapper.selectById((Serializable) info.get("tcid"));
        if (tc == null) return "failed";
        tc.setTarchive((Integer) info.get("archive"));
        return teachCourseMapper.updateById(tc) >= 1 ? "success" : "failed";
    }

    @PostMapping("/deleteCourse")
    public String deleteCourse(@RequestBody Map<String, String> info) {
        TeachCourse tc = teachCourseMapper.selectById((Serializable) info.get("tcid"));
        if (tc == null) return "failed";
        Course course = courseMapper.selectById(tc.getCid());
        if (course != null) {
            course.setArchive(2);
            courseMapper.updateById(course);
        }
        studyCourseMapper.delete(new QueryWrapper<StudyCourse>().eq("cid", tc.getCid()));
        teachCourseMapper.delete(new QueryWrapper<TeachCourse>().eq("cid", tc.getCid()));
        return "success";
    }

    @PostMapping("/updateSort")
    public String updateSort(@RequestBody Map<String, Object> info) {
        Object idsObject = info.get("tcids");
        if (!(idsObject instanceof List<?> ids)) return "failed";
        for (int i = 0; i < ids.size(); i++) {
            TeachCourse tc = teachCourseMapper.selectById((Serializable) String.valueOf(ids.get(i)));
            if (tc != null) {
                tc.setTsort(i);
                teachCourseMapper.updateById(tc);
            }
        }
        return "success";
    }
}
