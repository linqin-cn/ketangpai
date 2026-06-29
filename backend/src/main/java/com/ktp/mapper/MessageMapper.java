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

    @Select("SELECT * FROM message WHERE cid = #{cid} ORDER BY mpublish DESC")
    List<Map<String, Object>> getMessageList(@Param("cid") String cid);
}
