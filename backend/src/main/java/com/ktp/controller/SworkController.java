package com.ktp.controller;

import com.ktp.entity.Swork;
import com.ktp.entity.Twork;
import com.ktp.mapper.SworkMapper;
import com.ktp.mapper.TworkMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/swork")
@CrossOrigin
public class SworkController {

    @Autowired private SworkMapper sworkMapper;
    @Autowired private TworkMapper tworkMapper;

    @PostMapping("/insert")
    public Map<String, Object> insert(@RequestBody Map<String, Object> info) {
        Map<String, Object> result = new HashMap<>();
        Swork swork = new Swork();
        swork.setSwid(String.valueOf(System.currentTimeMillis()));
        swork.setTwid((String) info.get("twid"));
        swork.setSid((String) info.get("sid"));
        swork.setScontent((String) info.get("scontent"));
        swork.setSpublish((String) info.get("spublish"));
        swork.setCorrect(0);
        swork.setScore(0f);
        sworkMapper.insert(swork);
        result.put("result", 1);
        return result;
    }

    @PostMapping("/getAnswers")
    public List<Map<String, Object>> getAnswers(@RequestBody Map<String, String> info) {
        String kind = info.getOrDefault("kind", "0");
        String twid = info.get("twid");
        Twork twork = tworkMapper.selectById(twid);
        if (twork == null) return new ArrayList<>();

        switch (kind) {
            case "1":
                return sworkMapper.getSubmittedAnswers(twid);
            case "2":
                return sworkMapper.getUnsubmittedStudents(twid, twork.getCid());
            default:
                List<Map<String, Object>> answers = new ArrayList<>();
                answers.addAll(sworkMapper.getSubmittedAnswers(twid));
                answers.addAll(sworkMapper.getUnsubmittedStudents(twid, twork.getCid()));
                return answers;
        }
    }

    @PostMapping("/updateScore")
    public Map<String, Object> updateScore(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        try {
            result.put("result", sworkMapper.updateScore(info.get("id"), Float.parseFloat(info.get("score"))));
        } catch (NumberFormatException e) {
            result.put("result", 0);
            result.put("msg", "评分必须是数字");
        }
        return result;
    }

    @PostMapping("/updateCorrection")
    public Map<String, Object> updateCorrection(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        result.put("result", sworkMapper.updateCorrection(info.get("id"), info.get("correction")));
        return result;
    }

    @PostMapping("/updateSContent")
    public Map<String, Object> updateSContent(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        result.put("result", sworkMapper.updateSContent(info.get("swid"), info.get("content")));
        return result;
    }
}
