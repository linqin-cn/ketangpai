package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("teacher")
public class Teacher implements Serializable {
    @TableId(value = "tid", type = IdType.ASSIGN_ID)
    private String tid;
    private String tphone;
    private String temail;
    private String tpassword;
    private String tname;
    private String tcollege;
    private String timage;
}
