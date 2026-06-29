package com.ktp.controller;

import com.ktp.entity.Message;
import com.ktp.mapper.MessageMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/message")
@CrossOrigin
public class MessageController {

    @Autowired private MessageMapper messageMapper;

    @PostMapping("/getMessageListForTeacher")
    public List<Map<String, Object>> getMessageListForTeacher(@RequestBody Map<String, String> info) {
        return messageMapper.getMessageList(info.get("cid"));
    }

    @PostMapping("/getMessageListForStudent")
    public List<Map<String, Object>> getMessageListForStudent(@RequestBody Map<String, String> info) {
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
}
