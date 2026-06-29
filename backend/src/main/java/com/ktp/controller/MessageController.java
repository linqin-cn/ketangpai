package com.ktp.controller;

import com.ktp.entity.Message;
import com.ktp.entity.Twork;
import com.ktp.mapper.MessageMapper;
import com.ktp.mapper.TworkMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/message")
@CrossOrigin
public class MessageController {

    @Autowired private MessageMapper messageMapper;
    @Autowired private TworkMapper tworkMapper;

    @PostMapping("/getMessageListForTeacher")
    public List<Map<String, Object>> getMessageListForTeacher(@RequestBody Map<String, String> info) {
        return messageMapper.getMessageList(info.get("cid"));
    }

    @PostMapping("/getMessageListForStudent")
    public List<Map<String, Object>> getMessageListForStudent(@RequestBody Map<String, String> info) {
        String sid = info.get("sid");
        if (sid != null && !sid.isBlank()) {
            List<Map<String, Object>> messages = messageMapper.getMessageListForStudent(info.get("cid"), sid);
            messages.forEach(this::hideTargetPrefix);
            return messages;
        }
        return messageMapper.getMessageList(info.get("cid"));
    }

    @PostMapping("/insert")
    public int insert(@RequestBody Map<String, String> info) {
        Message message = new Message();
        message.setMid(String.valueOf(System.currentTimeMillis()));
        message.setCid(info.get("cid"));
        message.setMtitle(info.get("mtitle"));
        message.setMcontent(info.get("mcontent"));
        message.setMpublish(info.get("mpublish"));
        return messageMapper.insert(message);
    }

    @PostMapping("/remindHomework")
    public Map<String, Object> remindHomework(@RequestBody Map<String, String> info) {
        Map<String, Object> result = new HashMap<>();
        String twid = info.get("twid");
        String sid = info.get("sid");
        Twork work = tworkMapper.selectById(twid);
        if (work == null || sid == null || sid.isBlank()) {
            result.put("msg", "failed");
            return result;
        }
        Message message = new Message();
        message.setMid(String.valueOf(System.nanoTime()));
        message.setCid(work.getCid());
        message.setMtitle("作业催交通知");
        message.setMcontent("[TO:" + sid + "]请尽快提交作业《" + work.getWtitle() + "》，截止时间：" + work.getDeadline());
        message.setMpublish(java.time.LocalDate.now().toString());
        result.put("msg", messageMapper.insert(message) >= 1 ? "success" : "failed");
        return result;
    }

    private void hideTargetPrefix(Map<String, Object> message) {
        Object content = message.get("mcontent");
        if (content == null) return;
        String text = String.valueOf(content);
        if (text.startsWith("[TO:")) {
            int end = text.indexOf("]");
            if (end >= 0 && end + 1 < text.length()) {
                message.put("mcontent", text.substring(end + 1));
            }
        }
    }
}
