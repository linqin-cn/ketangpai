package com.ktp.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;

@RestController
@RequestMapping("/upload")
@CrossOrigin
public class UploadController {

    private static final String UPLOAD_DIR = "src/main/resources/static/uploads/";

    @PostMapping("/file")
    public Map<String, Object> uploadFile(@RequestParam("file") MultipartFile file,
                                          @RequestParam(value = "type", defaultValue = "homework") String type) {
        Map<String, Object> result = new HashMap<>();
        if (file.isEmpty()) {
            result.put("msg", "failed");
            return result;
        }
        try {
            String originalName = file.getOriginalFilename();
            String newName = System.currentTimeMillis() + "_" + originalName;
            String dir = UPLOAD_DIR + type + "/";
            File dirFile = new File(dir);
            if (!dirFile.exists()) dirFile.mkdirs();
            Path path = Paths.get(dir + newName);
            Files.write(path, file.getBytes());
            result.put("msg", "success");
            result.put("filename", originalName);
            result.put("filepath", "/uploads/" + type + "/" + newName);
        } catch (IOException e) {
            result.put("msg", "failed");
            result.put("error", e.getMessage());
        }
        return result;
    }
}
