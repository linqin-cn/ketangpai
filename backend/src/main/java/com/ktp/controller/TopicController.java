package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.ktp.entity.Topic;
import com.ktp.entity.TopicReply;
import com.ktp.mapper.TopicMapper;
import com.ktp.mapper.TopicReplyMapper;
import com.ktp.util.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/topic")
@CrossOrigin
public class TopicController {
    private static final String DISABLE_TITLE = "__DISCUSSION_DISABLED__";
    private static final String PIN_PREFIX = "[PIN]";

    @Autowired
    private TopicMapper topicMapper;
    @Autowired
    private TopicReplyMapper topicReplyMapper;

    @PostMapping("/list")
    public Result<?> getTopicList(@RequestBody Map<String, String> info) {
        String cid = info.get("cid");
        Map<String, Object> data = new HashMap<>();
        data.put("topics", topicMapper.getTopicList(cid));
        data.put("discussionDisabled", isDiscussionDisabled(cid));
        return Result.success(data);
    }

    @PostMapping("/add")
    public Result<?> addTopic(@RequestBody Map<String, Object> info) {
        String identify = (String) info.get("identify");
        String cid = (String) info.get("cid");
        if ("student".equals(identify) && isDiscussionDisabled(cid)) {
            return Result.error("教师已禁止学生话题讨论");
        }
        Topic topic = new Topic();
        topic.setTopicId(String.valueOf(System.currentTimeMillis()));
        topic.setCid(cid);
        topic.setUserId((String) info.get("userId"));
        topic.setUserName((String) info.get("userName"));
        topic.setIdentify(identify);
        topic.setTitle((String) info.get("title"));
        topic.setContent((String) info.get("content"));
        topic.setCreateTime(nowText());
        return topicMapper.insert(topic) >= 1 ? Result.success() : Result.error("发布失败");
    }

    @PostMapping("/detail")
    public Result<?> getTopicDetail(@RequestBody Map<String, String> info) {
        Topic topic = topicMapper.selectById(info.get("topicId"));
        if (topic == null) return Result.error("话题不存在");
        Map<String, Object> res = new HashMap<>();
        res.put("topic", topic);
        res.put("replyList", topicReplyMapper.getReplyList(info.get("topicId")));
        res.put("discussionDisabled", isDiscussionDisabled(topic.getCid()));
        return Result.success(res);
    }

    @PostMapping("/reply")
    public Result<?> addReply(@RequestBody Map<String, Object> info) {
        Topic topic = topicMapper.selectById((String) info.get("topicId"));
        if (topic == null) return Result.error("话题不存在");
        String identify = (String) info.get("identify");
        if ("student".equals(identify) && isDiscussionDisabled(topic.getCid())) {
            return Result.error("教师已禁止学生话题讨论");
        }
        boolean anonymous = Boolean.TRUE.equals(info.get("anonymous"));
        TopicReply reply = new TopicReply();
        reply.setReplyId(String.valueOf(System.currentTimeMillis()));
        reply.setTopicId(topic.getTopicId());
        reply.setUserId((String) info.get("userId"));
        reply.setUserName(anonymous ? "匿名用户" : (String) info.get("userName"));
        reply.setIdentify(identify);
        reply.setContent((String) info.get("content"));
        reply.setCreateTime(nowText());
        return topicReplyMapper.insert(reply) >= 1 ? Result.success() : Result.error("回复失败");
    }

    @PostMapping("/update")
    public Result<?> updateTopic(@RequestBody Map<String, String> info) {
        Topic topic = topicMapper.selectById(info.get("topicId"));
        if (topic == null) return Result.error("话题不存在");
        if (!canManageTopic(info, topic)) return Result.error("无权限操作该话题");
        topic.setTitle(info.get("title"));
        topic.setContent(keepPinPrefix(topic.getContent(), info.get("content")));
        return topicMapper.updateById(topic) >= 1 ? Result.success() : Result.error("编辑失败");
    }

    @PostMapping("/delete")
    public Result<?> deleteTopic(@RequestBody Map<String, String> info) {
        Topic topic = topicMapper.selectById(info.get("topicId"));
        if (topic == null) return Result.error("话题不存在");
        if (!canManageTopic(info, topic)) return Result.error("无权限操作该话题");
        topicReplyMapper.delete(new QueryWrapper<TopicReply>().eq("topic_id", info.get("topicId")));
        return topicMapper.deleteById(info.get("topicId")) >= 1 ? Result.success() : Result.error("删除失败");
    }

    @PostMapping("/pin")
    public Result<?> pinTopic(@RequestBody Map<String, String> info) {
        if (!"teacher".equals(info.get("identify"))) return Result.error("仅教师可以置顶话题");
        Topic topic = topicMapper.selectById(info.get("topicId"));
        if (topic == null) return Result.error("话题不存在");
        boolean pinned = Boolean.parseBoolean(info.getOrDefault("pinned", "false"));
        String content = stripPinPrefix(topic.getContent());
        topic.setContent(pinned ? PIN_PREFIX + content : content);
        return topicMapper.updateById(topic) >= 1 ? Result.success() : Result.error("操作失败");
    }

    @PostMapping("/discussion")
    public Result<?> setDiscussion(@RequestBody Map<String, String> info) {
        if (!"teacher".equals(info.get("identify"))) return Result.error("仅教师可以设置话题讨论");
        String cid = info.get("cid");
        boolean disabled = Boolean.parseBoolean(info.getOrDefault("disabled", "false"));
        Topic setting = topicMapper.getDiscussionSetting(cid);
        if (setting == null) {
            setting = new Topic();
            setting.setTopicId(String.valueOf(System.nanoTime()));
            setting.setCid(cid);
            setting.setUserId(info.get("userId"));
            setting.setUserName("system");
            setting.setIdentify("system");
            setting.setTitle(DISABLE_TITLE);
            setting.setCreateTime(nowText());
        }
        setting.setContent(disabled ? "1" : "0");
        int result = setting.getTopicId() != null && topicMapper.selectById(setting.getTopicId()) != null
                ? topicMapper.updateById(setting)
                : topicMapper.insert(setting);
        return result >= 1 ? Result.success() : Result.error("设置失败");
    }

    private boolean isDiscussionDisabled(String cid) {
        Topic setting = topicMapper.getDiscussionSetting(cid);
        return setting != null && "1".equals(setting.getContent());
    }

    private boolean canManageTopic(Map<String, String> info, Topic topic) {
        if ("teacher".equals(info.get("identify"))) return true;
        return topic.getUserId() != null && topic.getUserId().equals(info.get("userId"));
    }

    private String keepPinPrefix(String oldContent, String newContent) {
        return isPinned(oldContent) ? PIN_PREFIX + newContent : newContent;
    }

    private boolean isPinned(String content) {
        return content != null && content.startsWith(PIN_PREFIX);
    }

    private String stripPinPrefix(String content) {
        if (content == null) return "";
        return content.startsWith(PIN_PREFIX) ? content.substring(PIN_PREFIX.length()) : content;
    }

    private String nowText() {
        return new SimpleDateFormat("yyyy-MM-dd HH:mm:ss").format(new Date());
    }
}
