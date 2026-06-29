package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.Swork;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;
import java.util.Map;

@Mapper
public interface SworkMapper extends BaseMapper<Swork> {

    @Select("SELECT swork.*, student.snum, student.sname " +
            "FROM swork LEFT JOIN student ON swork.sid = student.sid " +
            "WHERE swork.twid = #{twid}")
    List<Map<String, Object>> getAllAnswers(@Param("twid") String twid);

    @Select("SELECT swork.*, student.snum, student.sname " +
            "FROM swork LEFT JOIN student ON swork.sid = student.sid " +
            "WHERE swork.twid = #{twid} AND swork.correct >= 0")
    List<Map<String, Object>> getSubmittedAnswers(@Param("twid") String twid);

    @Select("SELECT student.sid, student.snum, student.sname " +
            "FROM student " +
            "JOIN sc ON student.sid = sc.sid AND sc.cid = #{cid} " +
            "WHERE student.sid NOT IN (SELECT sid FROM swork WHERE twid = #{twid})")
    List<Map<String, Object>> getUnsubmittedStudents(@Param("twid") String twid, @Param("cid") String cid);

    @Update("UPDATE swork SET correction = #{correction}, correct = 1 WHERE swid = #{swid}")
    int updateCorrection(@Param("swid") String swid, @Param("correction") String correction);

    @Update("UPDATE swork SET score = #{score}, correct = 1 WHERE swid = #{swid}")
    int updateScore(@Param("swid") String swid, @Param("score") Float score);

    @Update("UPDATE swork SET scontent = #{scontent} WHERE swid = #{swid}")
    int updateSContent(@Param("swid") String swid, @Param("scontent") String scontent);
}
