package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.TopicReply;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface TopicReplyMapper extends BaseMapper<TopicReply> {
    @Select("SELECT reply_id AS replyId, topic_id AS topicId, user_id AS userId, user_name AS userName, identify, content, create_time AS createTime " +
            "FROM topic_reply WHERE topic_id = #{topicId} ORDER BY create_time ASC")
    List<Map<String, Object>> getReplyList(@Param("topicId") String topicId);
}
