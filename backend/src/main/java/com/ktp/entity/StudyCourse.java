package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("sc")
public class StudyCourse implements Serializable {
    @TableId(value = "scid", type = IdType.ASSIGN_ID)
    private String scid;
    private String sid;
    private String cid;
    private Float grade;
    private Integer sort;
    private Integer sarchive;
}
