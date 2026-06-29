package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.CourseFile;
import com.ktp.mapper.CourseFileMapper;
import com.ktp.util.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Map;

@RestController
@RequestMapping("/courseFile")
@CrossOrigin
public class CourseFileController {
    @Autowired
    private CourseFileMapper courseFileMapper;

    // 获取课程资料列表
    @PostMapping("/list")
    public Result<?> getFileList(@RequestBody Map<String, String> info) {
        return Result.success(courseFileMapper.getFileListByCid(info.get("cid")));
    }

    // 新增资料记录（前端先调用/upload/file上传文件，拿到路径后再调此接口）
    @PostMapping("/add")
    public Result<?> addFile(@RequestBody Map<String, Object> info) {
        CourseFile file = new CourseFile();
        file.setFid(String.valueOf(System.currentTimeMillis()));
        file.setCid((String) info.get("cid"));
        file.setTid((String) info.get("tid"));
        file.setFilename((String) info.get("filename"));
        file.setFilepath((String) info.get("filepath"));
        file.setType(Integer.parseInt(info.get("type").toString()));
        file.setUploadTime(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date()));
        return courseFileMapper.insert(file) >= 1 ? Result.success() : Result.error("添加失败");
    }

    // 删除资料
    @PostMapping("/delete")
    public Result<?> deleteFile(@RequestBody Map<String, String> info) {
        return courseFileMapper.deleteById(info.get("fid")) >= 1 ? Result.success() : Result.error("删除失败");
    }
}