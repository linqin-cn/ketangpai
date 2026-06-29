package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.Course;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;
import java.util.Map;

@Mapper
public interface CourseMapper extends BaseMapper<Course> {

    @Select("SELECT * FROM course WHERE invite = #{invite}")
    Course findByInvite(@Param("invite") String invite);

    @Select("SELECT course.cid, tc.tcid, course.cname, course.invite, course.cdate, course.tid, teacher.tname, teacher.tphone " +
            "FROM tc LEFT JOIN course ON tc.cid = course.cid LEFT JOIN teacher ON course.tid = teacher.tid " +
            "WHERE tc.tid = #{tid} AND tc.tarchive = 0 AND course.archive = 0 ORDER BY tc.tsort")
    List<Map<String, Object>> getCourseByTeacher(@Param("tid") String tid);

    @Select("SELECT course.cid, sc.scid, course.cname, course.invite, course.cdate, course.tid, teacher.tname, teacher.tphone " +
            "FROM sc LEFT JOIN course ON sc.cid = course.cid LEFT JOIN teacher ON course.tid = teacher.tid " +
            "WHERE sc.sid = #{sid} AND sc.sarchive = 0 AND course.archive = 0 ORDER BY sc.sort")
    List<Map<String, Object>> getCourseByStudent(@Param("sid") String sid);

    @Select("SELECT teacher.timage AS image, teacher.tname, teacher.tid, teacher.tphone, tc.job " +
            "FROM tc LEFT JOIN teacher ON teacher.tid = tc.tid WHERE tc.cid = #{cid}")
    List<Map<String, Object>> getCourseTeachers(@Param("cid") String cid);

    @Select("SELECT student.simage AS image, student.sname, student.sid, student.semail, student.snum, sc.scid " +
            "FROM sc LEFT JOIN student ON student.sid = sc.sid WHERE sc.cid = #{cid}")
    List<Map<String, Object>> getCourseStudents(@Param("cid") String cid);

    @Select("SELECT student.sid, student.sname, student.snum, COALESCE(ts.allsum, 0) AS allsum " +
            "FROM student JOIN sc ON sc.sid = student.sid LEFT JOIN " +
            "(SELECT swork.sid, SUM(twork.scale * swork.score) AS allsum FROM twork, swork " +
            "WHERE twork.cid = #{cid} AND twork.twid = swork.twid GROUP BY swork.sid) AS ts ON sc.sid = ts.sid " +
            "WHERE sc.cid = #{cid}")
    List<Map<String, Object>> getCourseGrade(@Param("cid") String cid);

    @Update("UPDATE course SET cname = #{cname}, cdate = #{cdate} WHERE cid = #{cid}")
    int updateCourse(@Param("cid") String cid, @Param("cname") String cname, @Param("cdate") String cdate);

    @Update("UPDATE course SET archive = #{archive} WHERE cid = #{cid}")
    int archiveCourse(@Param("cid") String cid, @Param("archive") Integer archive);
}
