package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.Topic;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface TopicMapper extends BaseMapper<Topic> {
    @Select("SELECT topic_id AS topicId, cid, user_id AS userId, user_name AS userName, identify, title, content, create_time AS createTime " +
            "FROM topic WHERE cid = #{cid} AND title <> '__DISCUSSION_DISABLED__' " +
            "ORDER BY CASE WHEN content LIKE '[PIN]%' THEN 0 ELSE 1 END, create_time DESC")
    List<Map<String, Object>> getTopicList(@Param("cid") String cid);

    @Select("SELECT * FROM topic WHERE cid = #{cid} AND title = '__DISCUSSION_DISABLED__' LIMIT 1")
    Topic getDiscussionSetting(@Param("cid") String cid);
}
