package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("tc")
public class TeachCourse implements Serializable {
    @TableId(value = "tcid", type = IdType.ASSIGN_ID)
    private String tcid;
    private String tid;
    private String cid;
    private Integer tarchive;
    private Integer job;
    private Integer tsort;
}
