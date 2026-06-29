package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("twork")
public class Twork implements Serializable {
    @TableId(value = "twid", type = IdType.ASSIGN_ID)
    private String twid;
    private String tid;
    private String cid;
    private String wtitle;
    private String tcontent;
    private String tpublish;
    private String deadline;
    private Float scale;
}
