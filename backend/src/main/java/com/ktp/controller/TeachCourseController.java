package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.Course;
import com.ktp.entity.TeachCourse;
import com.ktp.entity.Teacher;
import com.ktp.mapper.CourseMapper;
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
        return teachCourseMapper.deleteById((Serializable) info.get("tcid")) >= 1 ? "success" : "failed";
    }
}
