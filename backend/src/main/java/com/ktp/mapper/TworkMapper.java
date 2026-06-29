package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.Twork;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface TworkMapper extends BaseMapper<Twork> {

    @Select("SELECT twork.*, " +
            "(SELECT COUNT(*) FROM swork WHERE swork.twid = twork.twid) AS submitCount " +
            "FROM twork WHERE twork.cid = #{cid} ORDER BY twork.tpublish DESC")
    List<Map<String, Object>> findWorksForTeacher(@Param("cid") String cid);

    @Select("SELECT twork.*, swork.swid, swork.scontent, swork.correct, swork.score, swork.correction, swork.spublish " +
            "FROM twork LEFT JOIN swork ON twork.twid = swork.twid AND swork.sid = #{sid} " +
            "WHERE twork.cid = #{cid} ORDER BY twork.tpublish DESC")
    List<Map<String, Object>> findWorksForStudent(@Param("cid") String cid, @Param("sid") String sid);

    @Select("SELECT * FROM twork WHERE twid = #{twid}")
    Map<String, Object> findWorkByTwid(@Param("twid") String twid);

    @Select("SELECT twid, wtitle FROM twork WHERE cid = #{cid} ORDER BY tpublish DESC")
    List<Map<String, Object>> getNameList(@Param("cid") String cid);
}
