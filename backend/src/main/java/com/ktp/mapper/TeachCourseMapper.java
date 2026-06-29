package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.TeachCourse;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface TeachCourseMapper extends BaseMapper<TeachCourse> {

    @Select("SELECT * FROM tc WHERE cid = #{cid} AND tid = #{tid}")
    TeachCourse findByCidAndTid(@Param("cid") String cid, @Param("tid") String tid);

    @Select("SELECT * FROM tc WHERE tid = #{tid} AND tarchive = 1")
    List<Map<String, Object>> selectArchiveCourse(@Param("tid") String tid);

    @Select("SELECT COUNT(*) FROM tc WHERE tid = #{tid}")
    int sizeByTid(@Param("tid") String tid);
}
