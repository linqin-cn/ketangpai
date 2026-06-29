package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("topic")
public class Topic implements Serializable {
    @TableId(value = "topic_id", type = IdType.ASSIGN_ID)
    private String topicId;
    private String cid;
    private String userId;
    private String userName;
    private String identify;
    private String title;
    private String content;
    private String createTime;
}