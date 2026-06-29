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

    @Select("SELECT course.cid, sc.scid, course.cname, course.invite, course.cdate, course.archive AS courseArchive, course.tid, teacher.tname, teacher.tphone " +
            "FROM sc LEFT JOIN course ON sc.cid = course.cid LEFT JOIN teacher ON course.tid = teacher.tid " +
            "WHERE sc.sid = #{sid} AND (sc.sarchive = 1 OR course.archive = 1) ORDER BY sc.sort")
    List<Map<String, Object>> selectArchiveCourse(@Param("sid") String sid);

    @Select("SELECT COUNT(*) FROM sc WHERE sid = #{sid}")
    int sizeBySid(@Param("sid") String sid);
}
