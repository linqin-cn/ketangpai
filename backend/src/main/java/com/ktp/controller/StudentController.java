package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.Student;
import com.ktp.mapper.StudentMapper;
import cn.hutool.crypto.digest.DigestUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/student")
@CrossOrigin
public class StudentController {

    @Autowired
    private StudentMapper studentMapper;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        String phone = info.get("sPhone");
        String password = info.get("sPassword");
        QueryWrapper<Student> wrapper = new QueryWrapper<>();
        wrapper.eq("sphone", phone);
        Student student = studentMapper.selectOne(wrapper);
        if (student == null) {
            result.put("msg", "noStudent");
            return result;
        }
        if (!student.getSpassword().equals(DigestUtil.md5Hex(password))) {
            result.put("msg", "errorPassword");
            return result;
        }
        result.put("msg", "ok");
        return result;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        String phone = info.get("sPhone");
        QueryWrapper<Student> wrapper = new QueryWrapper<>();
        wrapper.eq("sphone", phone);
        if (studentMapper.selectOne(wrapper) != null) {
            result.put("msg", "haveStudent");
            return result;
        }
        Student student = new Student();
        student.setSid(String.valueOf(System.currentTimeMillis()));
        student.setSphone(phone);
        student.setSpassword(DigestUtil.md5Hex(info.get("sPassword")));
        student.setSnum(info.get("sNum"));
        student.setSemail(info.get("sEmail"));
        student.setSname(info.get("sName"));
        student.setScollege(info.get("sCollege"));
        studentMapper.insert(student);
        result.put("msg", "ok");
        return result;
    }

    @PostMapping("/getInfo")
    public Map<String, Object> getInfo(@RequestBody Map<String, String> info) {
        QueryWrapper<Student> wrapper = new QueryWrapper<>();
        wrapper.eq("sphone", info.get("phone"));
        Student student = studentMapper.selectOne(wrapper);
        Map<String, Object> result = new HashMap<>();
        if (student != null) {
            result.put("sid", student.getSid());
            result.put("sphone", student.getSphone());
            result.put("semail", student.getSemail());
            result.put("sname", student.getSname());
            result.put("snum", student.getSnum());
            result.put("scollege", student.getScollege());
            result.put("simage", student.getSimage());
        }
        return result;
    }

    @PostMapping("/update")
    public int update(@RequestBody Map<String, Object> info) {
        QueryWrapper<Student> wrapper = new QueryWrapper<>();
        wrapper.eq("sphone", info.get("sphone"));
        Student student = studentMapper.selectOne(wrapper);
        if (student == null) return 0;
        if (info.get("sname") != null) student.setSname((String) info.get("sname"));
        if (info.get("semail") != null) student.setSemail((String) info.get("semail"));
        if (info.get("scollege") != null) student.setScollege((String) info.get("scollege"));
        if (info.get("snum") != null) student.setSnum((String) info.get("snum"));
        if (info.get("spassword") != null && !"******".equals(info.get("spassword"))) {
            student.setSpassword(DigestUtil.md5Hex((String) info.get("spassword")));
        }
        if (info.get("simage") != null) student.setSimage((String) info.get("simage"));
        return studentMapper.updateById(student);
    }
}
