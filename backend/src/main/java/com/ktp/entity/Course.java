package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("course")
public class Course implements Serializable {
    @TableId(value = "cid", type = IdType.ASSIGN_ID)
    private String cid;
    private String tid;
    private String cname;
    private String cdate;
    private Integer cnum;
    private String invite;
    private Integer archive;
}
