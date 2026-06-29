package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("student")
public class Student implements Serializable {
    @TableId(value = "sid", type = IdType.ASSIGN_ID)
    private String sid;
    private String sphone;
    private String semail;
    private String spassword;
    private String snum;
    private String sname;
    private String scollege;
    private String simage;
}
