package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("message")
public class Message implements Serializable {
    @TableId(value = "mid", type = IdType.ASSIGN_ID)
    private String mid;
    private String cid;
    private String mtitle;
    private String mcontent;
    private String mpublish;
}
