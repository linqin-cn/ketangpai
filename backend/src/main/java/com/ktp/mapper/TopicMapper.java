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
    @Select("SELECT * FROM topic WHERE cid = #{cid} ORDER BY create_time DESC")
    List<Map<String, Object>> getTopicList(@Param("cid") String cid);
}