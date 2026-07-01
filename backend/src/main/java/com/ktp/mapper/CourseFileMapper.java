package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.CourseFile;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import java.util.List;
import java.util.Map;

@Mapper
public interface CourseFileMapper extends BaseMapper<CourseFile> {
    @Update("CREATE TABLE IF NOT EXISTS course_file (" +
            "fid VARCHAR(20) PRIMARY KEY, " +
            "cid VARCHAR(20) NOT NULL, " +
            "tid VARCHAR(20), " +
            "filename VARCHAR(255) NOT NULL, " +
            "filepath VARCHAR(500), " +
            "upload_time VARCHAR(30) NOT NULL, " +
            "type INT DEFAULT 0 COMMENT '0:附件资源 1:外链资源 2:文件夹'" +
            ")")
    void ensureTableExists();

    @Select("SELECT * FROM course_file WHERE cid = #{cid} ORDER BY upload_time DESC")
    List<Map<String, Object>> getFileListByCid(@Param("cid") String cid);
}
