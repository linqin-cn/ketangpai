package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.StudyCourse;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface StudyCourseMapper extends BaseMapper<StudyCourse> {

    @Select("SELECT * FROM sc WHERE cid = #{cid} AND sid = #{sid}")
    StudyCourse findByCidAndSid(@Param("cid") String cid, @Param("sid") String sid);

    @Select("SELECT * FROM sc WHERE sid = #{sid} AND sarchive = 1")
    List<Map<String, Object>> selectArchiveCourse(@Param("sid") String sid);

    @Select("SELECT COUNT(*) FROM sc WHERE sid = #{sid}")
    int sizeBySid(@Param("sid") String sid);
}
