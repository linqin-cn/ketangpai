package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.CourseFile;
import com.ktp.mapper.CourseFileMapper;
import com.ktp.util.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/courseFile")
@CrossOrigin
public class CourseFileController {
    private static final String FOLDER_SEPARATOR = "|||";
    private static final String STATIC_UPLOAD_DIR = "src/main/resources/static";

    @Autowired
    private CourseFileMapper courseFileMapper;

    private void ensureCourseFileTable() {
        courseFileMapper.ensureTableExists();
    }

    // 获取课程资料列表
    @PostMapping("/list")
    public Result<?> getFileList(@RequestBody Map<String, String> info) {
        ensureCourseFileTable();
        return Result.success(courseFileMapper.getFileListByCid(info.get("cid")));
    }

    // 新增资料记录（前端先调用/upload/file上传文件，拿到路径后再调此接口）
    @PostMapping("/add")
    public Result<?> addFile(@RequestBody Map<String, Object> info) {
        ensureCourseFileTable();
        String cid = (String) info.get("cid");
        String filename = (String) info.get("filename");
        String filepath = (String) info.get("filepath");
        Integer type = Integer.parseInt(info.get("type").toString());

        if (cid == null || cid.isBlank() || filename == null || filename.isBlank()) {
            return Result.error("参数不完整");
        }
        if (type != 2 && (filepath == null || filepath.isBlank())) {
            return Result.error("资料地址不能为空");
        }
        if (type == 2) {
            QueryWrapper<CourseFile> wrapper = new QueryWrapper<>();
            wrapper.eq("cid", cid).eq("type", 2).eq("filename", filename);
            if (courseFileMapper.selectCount(wrapper) > 0) {
                return Result.error("文件夹已存在");
            }
        }

        CourseFile file = new CourseFile();
        file.setFid(String.valueOf(System.currentTimeMillis()));
        file.setCid(cid);
        file.setTid((String) info.get("tid"));
        file.setFilename(filename);
        file.setFilepath(filepath);
        file.setType(type);
        file.setUploadTime(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date()));
        return courseFileMapper.insert(file) >= 1 ? Result.success() : Result.error("添加失败");
    }

    // 删除资料
    @PostMapping("/delete")
    public Result<?> deleteFile(@RequestBody Map<String, String> info) {
        ensureCourseFileTable();
        CourseFile file = courseFileMapper.selectById(info.get("fid"));
        if (file == null) return Result.error("资料不存在");

        if (Integer.valueOf(2).equals(file.getType())) {
            String folderName = file.getFilename();
            List<Map<String, Object>> fileList = courseFileMapper.getFileListByCid(file.getCid());
            boolean hasChildren = fileList.stream().anyMatch(item -> {
                Object typeValue = item.get("type");
                Integer itemType = typeValue == null ? 0 : Integer.parseInt(typeValue.toString());
                Object filenameValue = item.get("filename");
                return itemType != 2 && filenameValue != null && extractFolder(String.valueOf(filenameValue)).equals(folderName);
            });
            if (hasChildren) {
                return Result.error("文件夹非空，请先移动或删除其中资料");
            }
        }

        if (courseFileMapper.deleteById(info.get("fid")) < 1) {
            return Result.error("删除失败");
        }

        if (Integer.valueOf(0).equals(file.getType()) && file.getFilepath() != null && file.getFilepath().startsWith("/uploads/")) {
            try {
                Path path = Paths.get(STATIC_UPLOAD_DIR + file.getFilepath());
                Files.deleteIfExists(path);
            } catch (Exception ignored) {
            }
        }
        return Result.success();
    }

    // 移动资料到文件夹
    @PostMapping("/move")
    public Result<?> moveFile(@RequestBody Map<String, String> info) {
        ensureCourseFileTable();
        CourseFile file = courseFileMapper.selectById(info.get("fid"));
        if (file == null) return Result.error("资料不存在");
        if (Integer.valueOf(2).equals(file.getType())) return Result.error("暂不支持移动文件夹本身");

        String folder = info.getOrDefault("folder", "").trim();
        if (!folder.isEmpty()) {
            QueryWrapper<CourseFile> wrapper = new QueryWrapper<>();
            wrapper.eq("cid", file.getCid()).eq("type", 2).eq("filename", folder);
            if (courseFileMapper.selectCount(wrapper) == 0) {
                return Result.error("目标文件夹不存在");
            }
        }

        file.setFilename(buildFilename(extractName(file.getFilename()), folder));
        return courseFileMapper.updateById(file) >= 1 ? Result.success() : Result.error("移动失败");
    }

    private String extractFolder(String rawFilename) {
        if (rawFilename == null) return "";
        int index = rawFilename.indexOf(FOLDER_SEPARATOR);
        return index >= 0 ? rawFilename.substring(0, index) : "";
    }

    private String extractName(String rawFilename) {
        if (rawFilename == null) return "";
        int index = rawFilename.indexOf(FOLDER_SEPARATOR);
        return index >= 0 ? rawFilename.substring(index + FOLDER_SEPARATOR.length()) : rawFilename;
    }

    private String buildFilename(String name, String folder) {
        if (folder == null || folder.isBlank()) return name;
        return folder + FOLDER_SEPARATOR + name;
    }
}
