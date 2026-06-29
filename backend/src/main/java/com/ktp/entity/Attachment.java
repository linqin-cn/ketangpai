package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("attachment")
public class Attachment implements Serializable {
    @TableId(value = "aid", type = IdType.ASSIGN_ID)
    private String aid;
    private String twid;
    private String tsid;
    private String tid;
    private String filename;
    private String filepath;
    private Integer type;
}
