package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("course_file")
public class CourseFile implements Serializable {
    @TableId(value = "fid", type = IdType.ASSIGN_ID)
    private String fid;
    private String cid;
    private String tid;
    private String filename;
    private String filepath;
    private String uploadTime;
    private Integer type;
}