package com.ktp.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ktp.entity.CourseFile;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;
import java.util.Map;

@Mapper
public interface CourseFileMapper extends BaseMapper<CourseFile> {
    @Select("SELECT * FROM course_file WHERE cid = #{cid} ORDER BY upload_time DESC")
    List<Map<String, Object>> getFileListByCid(@Param("cid") String cid);
}