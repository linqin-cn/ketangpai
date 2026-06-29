package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.Message;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface MessageMapper extends BaseMapper<Message> {

    @Select("SELECT * FROM message WHERE cid = #{cid} AND mcontent NOT LIKE '[TO:%' ORDER BY mpublish DESC")
    List<Map<String, Object>> getMessageList(@Param("cid") String cid);

    @Select("SELECT * FROM message WHERE cid = #{cid} " +
            "AND (mcontent NOT LIKE '[TO:%' OR mcontent LIKE CONCAT('[TO:', #{sid}, ']%')) " +
            "ORDER BY mpublish DESC")
    List<Map<String, Object>> getMessageListForStudent(@Param("cid") String cid, @Param("sid") String sid);
}
