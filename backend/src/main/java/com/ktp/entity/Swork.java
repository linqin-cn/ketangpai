package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("swork")
public class Swork implements Serializable {
    @TableId(value = "swid", type = IdType.ASSIGN_ID)
    private String swid;
    private String twid;
    private String sid;
    private String scontent;
    private String spublish;
    private Integer correct;
    private Float score;
    private String correction;
}
