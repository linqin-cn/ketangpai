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

    @Select("SELECT course.cid, tc.tcid, course.cname, course.invite, course.cdate, course.archive AS courseArchive, course.tid, teacher.tname, teacher.tphone " +
            "FROM tc LEFT JOIN course ON tc.cid = course.cid LEFT JOIN teacher ON course.tid = teacher.tid " +
            "WHERE tc.tid = #{tid} AND (tc.tarchive = 1 OR course.archive = 1) ORDER BY tc.tsort")
    List<Map<String, Object>> selectArchiveCourse(@Param("tid") String tid);

    @Select("SELECT COUNT(*) FROM tc WHERE tid = #{tid}")
    int sizeByTid(@Param("tid") String tid);
}
