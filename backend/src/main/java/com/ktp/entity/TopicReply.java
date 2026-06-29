package com.ktp.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import java.io.Serializable;

@Data
@TableName("topic_reply")
public class TopicReply implements Serializable {
    @TableId(value = "reply_id", type = IdType.ASSIGN_ID)
    private String replyId;
    private String topicId;
    private String userId;
    private String userName;
    private String identify;
    private String content;
    private String createTime;
}