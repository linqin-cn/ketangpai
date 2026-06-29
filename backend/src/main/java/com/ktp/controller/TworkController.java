package com.ktp.controller;

import com.ktp.entity.Twork;
import com.ktp.mapper.TworkMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.io.Serializable;

@RestController
@RequestMapping("/twork")
@CrossOrigin
public class TworkController {

    @Autowired private TworkMapper tworkMapper;

    @PostMapping("/insert")
    public Map<String, Object> insert(@RequestBody Map<String, Object> info) {
        Map<String, Object> result = new HashMap<>();
        Twork twork = new Twork();
        String twid = String.valueOf(System.currentTimeMillis());
        twork.setTwid(twid);
        twork.setTid((String) info.get("tid"));
        twork.setCid((String) info.get("cid"));
        twork.setWtitle((String) info.get("wtitle"));
        twork.setTcontent((String) info.get("tcontent"));
        twork.setTpublish((String) info.get("tpublish"));
        twork.setDeadline((String) info.get("deadline"));
        twork.setScale(info.get("scale") != null ? Float.parseFloat(info.get("scale").toString()) : 0f);
        tworkMapper.insert(twork);
        result.put("result", 1);
        result.put("twid", twid);
        return result;
    }

    @PostMapping("/delete")
    public Map<String, Object> delete(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        result.put("result", tworkMapper.deleteById((Serializable) info.get("id")));
        return result;
    }

    @PostMapping("/update")
    public Map<String, Object> update(@RequestBody Map<String, Object> info) {
        Map<String, Object> result = new HashMap<>();
        Twork twork = tworkMapper.selectById((Serializable) info.get("twid"));
        if (twork == null) return result;
        if (info.get("wtitle") != null) twork.setWtitle((String) info.get("wtitle"));
        if (info.get("tcontent") != null) twork.setTcontent((String) info.get("tcontent"));
        if (info.get("deadline") != null) twork.setDeadline((String) info.get("deadline"));
        if (info.get("scale") != null) twork.setScale(Float.parseFloat(info.get("scale").toString()));
        result.put("result", tworkMapper.updateById(twork));
        return result;
    }

    @PostMapping("/findWorksForTeacher")
    public List<Map<String, Object>> findWorksForTeacher(@RequestBody Map<String, String> info) {
        return tworkMapper.findWorksForTeacher(info.get("id"));
    }

    @PostMapping("/findWorksForStudent")
    public List<Map<String, Object>> findWorksForStudent(@RequestBody Map<String, String> info) {
        return tworkMapper.findWorksForStudent(info.get("cid"), info.get("sid"));
    }

    @PostMapping("/findWorksByTwid")
    public Map<String, Object> findWorksByTwid(@RequestBody Map<String, String> info) {
        return tworkMapper.findWorkByTwid(info.get("id"));
    }

    @PostMapping("/getNameList")
    public List<Map<String, Object>> getNameList(@RequestBody Map<String, String> info) {
        return tworkMapper.getNameList(info.get("id"));
    }
}
