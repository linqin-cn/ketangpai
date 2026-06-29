package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.Teacher;
import com.ktp.mapper.TeacherMapper;
import cn.hutool.crypto.digest.DigestUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.imageio.ImageIO;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.*;
import java.util.List;

@RestController
@RequestMapping("/teacher")
@CrossOrigin
public class TeacherController {

    @Autowired
    private TeacherMapper teacherMapper;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        String phone = info.get("tPhone");
        String password = info.get("tPassword");
        QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
        wrapper.eq("tphone", phone);
        Teacher teacher = teacherMapper.selectOne(wrapper);
        if (teacher == null) {
            result.put("msg", "noTeacher");
            return result;
        }
        if (!teacher.getTpassword().equals(DigestUtil.md5Hex(password))) {
            result.put("msg", "errorPassword");
            return result;
        }
        result.put("msg", "ok");
        return result;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        String phone = info.get("tPhone");
        QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
        wrapper.eq("tphone", phone);
        if (teacherMapper.selectOne(wrapper) != null) {
            result.put("msg", "haveTeacher");
            return result;
        }
        Teacher teacher = new Teacher();
        teacher.setTid(String.valueOf(System.currentTimeMillis()));
        teacher.setTphone(phone);
        teacher.setTpassword(DigestUtil.md5Hex(info.get("tPassword")));
        teacher.setTemail(info.get("tEmail"));
        teacher.setTname(info.get("tName"));
        teacher.setTcollege(info.get("tCollege"));
        teacherMapper.insert(teacher);
        result.put("msg", "ok");
        return result;
    }

    @PostMapping("/getInfo")
    public Map<String, Object> getInfo(@RequestBody Map<String, String> info) {
        QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
        wrapper.eq("tphone", info.get("phone"));
        Teacher teacher = teacherMapper.selectOne(wrapper);
        Map<String, Object> result = new HashMap<>();
        if (teacher != null) {
            result.put("tid", teacher.getTid());
            result.put("tphone", teacher.getTphone());
            result.put("temail", teacher.getTemail());
            result.put("tname", teacher.getTname());
            result.put("tcollege", teacher.getTcollege());
            result.put("timage", teacher.getTimage());
        }
        return result;
    }

    @PostMapping("/getTid")
    public Map<String, Object> getTid(@RequestBody Map<String, String> info) {
        QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
        wrapper.eq("tphone", info.get("phone"));
        Teacher teacher = teacherMapper.selectOne(wrapper);
        Map<String, Object> result = new HashMap<>();
        if (teacher != null) {
            result.put("tid", teacher.getTid());
        }
        return result;
    }

    @PostMapping("/update")
    public int update(@RequestBody Map<String, Object> info) {
        QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
        wrapper.eq("tphone", info.get("tphone"));
        Teacher teacher = teacherMapper.selectOne(wrapper);
        if (teacher == null) return 0;
        if (info.get("tname") != null) teacher.setTname((String) info.get("tname"));
        if (info.get("temail") != null) teacher.setTemail((String) info.get("temail"));
        if (info.get("tcollege") != null) teacher.setTcollege((String) info.get("tcollege"));
        if (info.get("tpassword") != null && !"******".equals(info.get("tpassword"))) {
            teacher.setTpassword(DigestUtil.md5Hex((String) info.get("tpassword")));
        }
        if (info.get("timage") != null) teacher.setTimage((String) info.get("timage"));
        return teacherMapper.updateById(teacher);
    }

    @GetMapping("/getSecurityCode")
    public Map<String, String> getCode() {
        Map<String, String> result = new HashMap<>();
        String code = generateCode(4);
        result.put("code", code);
        result.put("image", generateCodeImage(code));
        return result;
    }

    private String generateCode(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder sb = new StringBuilder();
        Random random = new Random();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private String generateCodeImage(String code) {
        int width = 120, height = 40;
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        g.setColor(new Color(240, 240, 240));
        g.fillRect(0, 0, width, height);
        g.setFont(new Font("Arial", Font.BOLD, 24));
        Random random = new Random();
        for (int i = 0; i < code.length(); i++) {
            g.setColor(new Color(random.nextInt(150), random.nextInt(150), random.nextInt(150)));
            g.drawString(String.valueOf(code.charAt(i)), 20 + i * 25, 30);
        }
        for (int i = 0; i < 50; i++) {
            g.setColor(new Color(random.nextInt(200), random.nextInt(200), random.nextInt(200)));
            g.drawLine(random.nextInt(width), random.nextInt(height), random.nextInt(width), random.nextInt(height));
        }
        g.dispose();
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            ImageIO.write(image, "png", bos);
            return Base64.getEncoder().encodeToString(bos.toByteArray());
        } catch (Exception e) {
            return "";
        }
    }
}
