package com.ktp.controller;

import com.ktp.entity.Topic;
import com.ktp.entity.TopicReply;
import com.ktp.mapper.TopicMapper;
import com.ktp.mapper.TopicReplyMapper;
import com.ktp.util.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Map;

@RestController
@RequestMapping("/topic")
@CrossOrigin
public class TopicController {
    @Autowired
    private TopicMapper topicMapper;
    @Autowired
    private TopicReplyMapper topicReplyMapper;

    // 获取课程话题列表
    @PostMapping("/list")
    public Result<?> getTopicList(@RequestBody Map<String, String> info) {
        return Result.success(topicMapper.getTopicList(info.get("cid")));
    }

    // 发布话题
    @PostMapping("/add")
    public Result<?> addTopic(@RequestBody Map<String, Object> info) {
        Topic topic = new Topic();
        topic.setTopicId(String.valueOf(System.currentTimeMillis()));
        topic.setCid((String) info.get("cid"));
        topic.setUserId((String) info.get("userId"));
        topic.setUserName((String) info.get("userName"));
        topic.setIdentify((String) info.get("identify"));
        topic.setTitle((String) info.get("title"));
        topic.setContent((String) info.get("content"));
        topic.setCreateTime(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date()));
        return topicMapper.insert(topic) >= 1 ? Result.success() : Result.error("发布失败");
    }

    // 获取话题详情+回复列表
    @PostMapping("/detail")
    public Result<?> getTopicDetail(@RequestBody Map<String, String> info) {
        Topic topic = topicMapper.selectById(info.get("topicId"));
        if (topic == null) return Result.error("话题不存在");
        Map<String, Object> res = new java.util.HashMap<>();
        res.put("topic", topic);
        res.put("replyList", topicReplyMapper.getReplyList(info.get("topicId")));
        return Result.success(res);
    }

    // 发布回复
    @PostMapping("/reply")
    public Result<?> addReply(@RequestBody Map<String, Object> info) {
        TopicReply reply = new TopicReply();
        reply.setReplyId(String.valueOf(System.currentTimeMillis()));
        reply.setTopicId((String) info.get("topicId"));
        reply.setUserId((String) info.get("userId"));
        reply.setUserName((String) info.get("userName"));
        reply.setIdentify((String) info.get("identify"));
        reply.setContent((String) info.get("content"));
        reply.setCreateTime(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date()));
        return topicReplyMapper.insert(reply) >= 1 ? Result.success() : Result.error("回复失败");
    }

    // 删除话题（仅发布人可删）
    @PostMapping("/delete")
    public Result<?> deleteTopic(@RequestBody Map<String, String> info) {
        // 先删回复再删话题
        topicReplyMapper.delete(new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<TopicReply>().eq("topic_id", info.get("topicId")));
        return topicMapper.deleteById(info.get("topicId")) >= 1 ? Result.success() : Result.error("删除失败");
    }
}