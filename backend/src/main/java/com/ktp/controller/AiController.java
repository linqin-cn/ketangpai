package com.ktp.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ktp.entity.Course;
import com.ktp.entity.Message;
import com.ktp.entity.Student;
import com.ktp.entity.StudyCourse;
import com.ktp.entity.Teacher;
import com.ktp.entity.TeachCourse;
import com.ktp.entity.Twork;
import com.ktp.mapper.CourseMapper;
import com.ktp.mapper.MessageMapper;
import com.ktp.mapper.StudentMapper;
import com.ktp.mapper.StudyCourseMapper;
import com.ktp.mapper.TeacherMapper;
import com.ktp.mapper.TeachCourseMapper;
import com.ktp.mapper.TworkMapper;
import com.ktp.util.Result;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/ai")
@CrossOrigin
public class AiController {

    @Value("${ai.api-url:}")
    private String apiUrl;

    @Value("${ai.api-key:}")
    private String apiKey;

    @Value("${ai.model:gpt-4o-mini}")
    private String model;

    @Value("${ai.timeout-seconds:60}")
    private int timeoutSeconds;

    @Autowired private CourseMapper courseMapper;
    @Autowired private TeacherMapper teacherMapper;
    @Autowired private StudentMapper studentMapper;
    @Autowired private TeachCourseMapper teachCourseMapper;
    @Autowired private StudyCourseMapper studyCourseMapper;
    @Autowired private TworkMapper tworkMapper;
    @Autowired private MessageMapper messageMapper;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @PostMapping("/chat")
    public Result<Map<String, Object>> chat(@RequestBody ChatRequest chatRequest) {
        if (apiUrl == null || apiUrl.isBlank() || apiKey == null || apiKey.isBlank()) {
            return Result.error("AI API 未配置，请先在 application.yml 中配置 ai.api-url 和 ai.api-key");
        }

        List<Map<String, Object>> messages = normalizeMessages(chatRequest);
        if (messages.isEmpty()) {
            return Result.error("请输入要咨询的问题");
        }

        try {
            Map<String, Object> firstPayload = buildPayload(messages, true);
            JsonNode firstResponse = postToAi(firstPayload);
            JsonNode firstMessage = firstResponse.path("choices").path(0).path("message");
            JsonNode toolCalls = firstMessage.path("tool_calls");
            List<Map<String, Object>> actions = new ArrayList<>();

            if (toolCalls.isArray() && !toolCalls.isEmpty()) {
                messages.add(objectMapper.convertValue(firstMessage, Map.class));
                for (JsonNode toolCall : toolCalls) {
                    String toolCallId = toolCall.path("id").asText();
                    String toolName = toolCall.path("function").path("name").asText();
                    String argumentsText = toolCall.path("function").path("arguments").asText("{}");
                    JsonNode arguments = objectMapper.readTree(argumentsText);
                    Map<String, Object> actionResult = executeTool(toolName, arguments, chatRequest == null ? null : chatRequest.getUser());
                    actions.add(actionResult);

                    Map<String, Object> toolMessage = new HashMap<>();
                    toolMessage.put("role", "tool");
                    toolMessage.put("tool_call_id", toolCallId);
                    toolMessage.put("name", toolName);
                    toolMessage.put("content", objectMapper.writeValueAsString(actionResult));
                    messages.add(toolMessage);
                }

                Map<String, Object> secondPayload = buildPayload(messages, false);
                JsonNode secondResponse = postToAi(secondPayload);
                String answer = extractAnswer(secondResponse);
                return success(answer.isBlank() ? buildFallbackAnswer(actions) : answer, actions);
            }

            String answer = extractAnswer(firstResponse);
            if (answer.isBlank()) {
                return Result.error("AI API 返回内容为空，请确认模型名称和接口格式是否正确");
            }
            return success(answer, actions);
        } catch (Exception e) {
            return Result.error("AI 对话失败：" + e.getMessage());
        }
    }

    private Map<String, Object> buildPayload(List<Map<String, Object>> messages, boolean includeTools) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("model", model);
        payload.put("messages", messages);
        payload.put("temperature", 0.4);
        if (includeTools) {
            payload.put("tools", buildTools());
            payload.put("tool_choice", "auto");
        }
        return payload;
    }

    private JsonNode postToAi(Map<String, Object> payload) throws Exception {
        String requestBody = objectMapper.writeValueAsString(payload);
        String chatApiUrl = normalizeChatApiUrl(apiUrl);
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(chatApiUrl))
                .timeout(java.time.Duration.ofSeconds(timeoutSeconds))
                .header("Content-Type", "application/json")
                .header("Accept", "application/json")
                .header("Authorization", "Bearer " + apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        String responseBody = response.body() == null ? "" : response.body().trim();
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("AI API 请求失败：" + response.statusCode() + " " + limitText(responseBody));
        }
        if (looksLikeHtml(responseBody)) {
            throw new IllegalStateException("AI API 地址返回了网页 HTML，不是 JSON。请把 ai.api-url 配置为 OpenAI 兼容聊天接口，例如：https://你的网关地址/v1/chat/completions");
        }
        return objectMapper.readTree(responseBody);
    }

    private List<Map<String, Object>> normalizeMessages(ChatRequest chatRequest) {
        List<Map<String, Object>> messages = new ArrayList<>();
        messages.add(message("system", "你是课堂派在线课堂管理平台中的 AI 助手。你既能回答问题，也能在用户明确要求时调用工具办理事务。可用工具包括：查询我的课程、创建课程、加入课程、发布作业、发布公告。缺少必要信息时先追问，不要猜测。执行工具前只使用白名单工具，不要编造结果。回答使用简洁中文。"));

        if (chatRequest != null && chatRequest.getUser() != null) {
            UserContext user = chatRequest.getUser();
            String roleText = user.getIdentify() == null ? "未登录" : user.getIdentify();
            String phoneText = user.getId() == null ? "未知" : user.getId();
            messages.add(message("system", "当前前端用户身份：" + roleText + "，手机号：" + phoneText + "。涉及课程、作业、公告操作时必须按该身份执行权限校验。"));
        }

        if (chatRequest != null && chatRequest.getMessages() != null && !chatRequest.getMessages().isEmpty()) {
            for (AiMessage item : chatRequest.getMessages()) {
                if (item == null || item.getContent() == null || item.getContent().isBlank()) {
                    continue;
                }
                String role = "assistant".equals(item.getRole()) ? "assistant" : "user";
                messages.add(message(role, item.getContent().trim()));
            }
            return messages.size() > 2 ? messages : new ArrayList<>();
        }

        if (chatRequest != null && chatRequest.getQuestion() != null && !chatRequest.getQuestion().isBlank()) {
            messages.add(message("user", chatRequest.getQuestion().trim()));
        }
        return messages.size() > 2 ? messages : new ArrayList<>();
    }

    private Map<String, Object> executeTool(String toolName, JsonNode args, UserContext user) {
        try {
            return switch (toolName) {
                case "get_my_courses" -> getMyCourses(user);
                case "create_course" -> createCourse(args, user);
                case "join_course" -> joinCourse(args, user);
                case "publish_assignment" -> publishAssignment(args, user);
                case "publish_announcement" -> publishAnnouncement(args, user);
                default -> toolError(toolName, "未知工具");
            };
        } catch (Exception e) {
            return toolError(toolName, e.getMessage());
        }
    }

    private Map<String, Object> getMyCourses(UserContext user) {
        ResolvedUser resolved = resolveUser(user);
        List<Map<String, Object>> courses = "teacher".equals(resolved.identify)
                ? courseMapper.getCourseByTeacher(resolved.userId)
                : courseMapper.getCourseByStudent(resolved.userId);
        Map<String, Object> result = toolOk("get_my_courses", "查询成功");
        result.put("courses", courses);
        return result;
    }

    private Map<String, Object> createCourse(JsonNode args, UserContext user) {
        ResolvedUser resolved = requireTeacher(user);
        String cname = requiredText(args, "cname", "课程名称 cname 不能为空");
        String cdate = optionalText(args, "cdate", "2026年春季学期");
        String cid = String.valueOf(System.currentTimeMillis());
        String invite = generateInviteCode(8);

        Course course = new Course();
        course.setCid(cid);
        course.setTid(resolved.userId);
        course.setCname(cname);
        course.setCdate(cdate);
        course.setCnum(0);
        course.setArchive(0);
        course.setInvite(invite);
        courseMapper.insert(course);

        TeachCourse tc = new TeachCourse();
        tc.setTcid(String.valueOf(System.nanoTime()));
        tc.setCid(cid);
        tc.setTid(resolved.userId);
        tc.setJob(0);
        tc.setTarchive(0);
        tc.setTsort(teachCourseMapper.sizeByTid(resolved.userId));
        teachCourseMapper.insert(tc);

        Map<String, Object> result = toolOk("create_course", "课程创建成功");
        result.put("cid", cid);
        result.put("cname", cname);
        result.put("cdate", cdate);
        result.put("invite", invite);
        return result;
    }

    private Map<String, Object> joinCourse(JsonNode args, UserContext user) {
        ResolvedUser resolved = resolveUser(user);
        String invite = requiredText(args, "invite", "课程邀请码 invite 不能为空");
        Course course = courseMapper.findByInvite(invite);
        if (course == null) {
            throw new IllegalArgumentException("课程不存在，请检查邀请码");
        }
        if (course.getArchive() != null && course.getArchive() != 0) {
            throw new IllegalArgumentException("课程已归档，无法加入");
        }

        if ("teacher".equals(resolved.identify)) {
            if (teachCourseMapper.findByCidAndTid(course.getCid(), resolved.userId) != null) {
                throw new IllegalArgumentException("你已加入该课程");
            }
            TeachCourse tc = new TeachCourse();
            tc.setTcid(String.valueOf(System.nanoTime()));
            tc.setCid(course.getCid());
            tc.setTid(resolved.userId);
            tc.setJob(1);
            tc.setTarchive(0);
            tc.setTsort(teachCourseMapper.sizeByTid(resolved.userId) + 1);
            teachCourseMapper.insert(tc);
        } else {
            if (studyCourseMapper.findByCidAndSid(course.getCid(), resolved.userId) != null) {
                throw new IllegalArgumentException("你已加入该课程");
            }
            StudyCourse sc = new StudyCourse();
            sc.setScid(String.valueOf(System.nanoTime()));
            sc.setCid(course.getCid());
            sc.setSid(resolved.userId);
            sc.setGrade(0f);
            sc.setSort(studyCourseMapper.sizeBySid(resolved.userId) + 1);
            sc.setSarchive(0);
            studyCourseMapper.insert(sc);
        }

        Map<String, Object> result = toolOk("join_course", "加入课程成功");
        result.put("cid", course.getCid());
        result.put("cname", course.getCname());
        return result;
    }

    private Map<String, Object> publishAssignment(JsonNode args, UserContext user) {
        ResolvedUser resolved = requireTeacher(user);
        Course course = resolveTeacherCourse(args, resolved.userId);
        String title = requiredText(args, "title", "作业标题 title 不能为空");
        String content = requiredText(args, "content", "作业内容 content 不能为空");
        String deadline = requiredText(args, "deadline", "截止时间 deadline 不能为空");
        float scale = (float) args.path("scale").asDouble(100d);

        Twork twork = new Twork();
        String twid = String.valueOf(System.currentTimeMillis());
        twork.setTwid(twid);
        twork.setTid(resolved.userId);
        twork.setCid(course.getCid());
        twork.setWtitle(title);
        twork.setTcontent(content);
        twork.setTpublish(nowText());
        twork.setDeadline(deadline);
        twork.setScale(scale);
        tworkMapper.insert(twork);

        Map<String, Object> result = toolOk("publish_assignment", "作业发布成功");
        result.put("twid", twid);
        result.put("course", course.getCname());
        result.put("title", title);
        result.put("deadline", deadline);
        result.put("scale", scale);
        return result;
    }

    private Map<String, Object> publishAnnouncement(JsonNode args, UserContext user) {
        ResolvedUser resolved = requireTeacher(user);
        Course course = resolveTeacherCourse(args, resolved.userId);
        String title = requiredText(args, "title", "公告标题 title 不能为空");
        String content = requiredText(args, "content", "公告内容 content 不能为空");

        Message message = new Message();
        message.setMid(String.valueOf(System.currentTimeMillis()));
        message.setCid(course.getCid());
        message.setMtitle(title);
        message.setMcontent(content);
        message.setMpublish(nowText());
        messageMapper.insert(message);

        Map<String, Object> result = toolOk("publish_announcement", "公告发布成功");
        result.put("course", course.getCname());
        result.put("title", title);
        return result;
    }

    private ResolvedUser resolveUser(UserContext user) {
        if (user == null || user.getId() == null || user.getId().isBlank() || user.getIdentify() == null || user.getIdentify().isBlank()) {
            throw new IllegalArgumentException("请先登录后再使用课程操作功能");
        }
        if ("teacher".equals(user.getIdentify())) {
            QueryWrapper<Teacher> wrapper = new QueryWrapper<>();
            wrapper.eq("tphone", user.getId());
            Teacher teacher = teacherMapper.selectOne(wrapper);
            if (teacher == null) {
                throw new IllegalArgumentException("未找到当前教师账号");
            }
            return new ResolvedUser("teacher", teacher.getTid());
        }
        if ("student".equals(user.getIdentify())) {
            QueryWrapper<Student> wrapper = new QueryWrapper<>();
            wrapper.eq("sphone", user.getId());
            Student student = studentMapper.selectOne(wrapper);
            if (student == null) {
                throw new IllegalArgumentException("未找到当前学生账号");
            }
            return new ResolvedUser("student", student.getSid());
        }
        throw new IllegalArgumentException("未知用户身份：" + user.getIdentify());
    }

    private ResolvedUser requireTeacher(UserContext user) {
        ResolvedUser resolved = resolveUser(user);
        if (!"teacher".equals(resolved.identify)) {
            throw new IllegalArgumentException("当前操作仅教师可用");
        }
        return resolved;
    }

    private Course resolveTeacherCourse(JsonNode args, String tid) {
        String cid = optionalText(args, "cid", "");
        String courseName = optionalText(args, "courseName", "");
        List<Map<String, Object>> courses = courseMapper.getCourseByTeacher(tid);
        for (Map<String, Object> item : courses) {
            String itemCid = String.valueOf(item.get("cid"));
            String itemName = String.valueOf(item.get("cname"));
            if ((!cid.isBlank() && cid.equals(itemCid)) || (!courseName.isBlank() && itemName.contains(courseName))) {
                Course course = courseMapper.selectById(itemCid);
                if (course != null) {
                    return course;
                }
            }
        }
        throw new IllegalArgumentException("未找到你有权限操作的课程，请提供准确课程名称或课程ID");
    }

    private List<Map<String, Object>> buildTools() {
        List<Map<String, Object>> tools = new ArrayList<>();
        tools.add(tool("get_my_courses", "查询当前登录用户的课程列表", Map.of("type", "object", "properties", Map.of())));
        tools.add(tool("create_course", "教师创建课程", objectSchema(Map.of(
                "cname", prop("string", "课程名称"),
                "cdate", prop("string", "学期，例如 2026年春季学期")
        ), List.of("cname"))));
        tools.add(tool("join_course", "教师或学生通过邀请码加入课程", objectSchema(Map.of(
                "invite", prop("string", "课程邀请码")
        ), List.of("invite"))));
        tools.add(tool("publish_assignment", "教师在自己的课程中发布作业", objectSchema(Map.of(
                "cid", prop("string", "课程ID，可选"),
                "courseName", prop("string", "课程名称，可选"),
                "title", prop("string", "作业标题"),
                "content", prop("string", "作业内容"),
                "deadline", prop("string", "截止时间，尽量使用用户给出的原文或 yyyy-MM-dd HH:mm:ss"),
                "scale", prop("number", "作业分值或权重，默认 100")
        ), List.of("title", "content", "deadline"))));
        tools.add(tool("publish_announcement", "教师在自己的课程中发布公告", objectSchema(Map.of(
                "cid", prop("string", "课程ID，可选"),
                "courseName", prop("string", "课程名称，可选"),
                "title", prop("string", "公告标题"),
                "content", prop("string", "公告内容")
        ), List.of("title", "content"))));
        return tools;
    }

    private Map<String, Object> tool(String name, String description, Map<String, Object> parameters) {
        Map<String, Object> function = new HashMap<>();
        function.put("name", name);
        function.put("description", description);
        function.put("parameters", parameters);
        Map<String, Object> tool = new HashMap<>();
        tool.put("type", "function");
        tool.put("function", function);
        return tool;
    }

    private Map<String, Object> objectSchema(Map<String, Object> properties, List<String> required) {
        Map<String, Object> schema = new HashMap<>();
        schema.put("type", "object");
        schema.put("properties", properties);
        schema.put("required", required);
        return schema;
    }

    private Map<String, Object> prop(String type, String description) {
        Map<String, Object> prop = new HashMap<>();
        prop.put("type", type);
        prop.put("description", description);
        return prop;
    }

    private Map<String, Object> message(String role, String content) {
        Map<String, Object> message = new HashMap<>();
        message.put("role", role);
        message.put("content", content);
        return message;
    }

    private Map<String, Object> toolOk(String toolName, String message) {
        Map<String, Object> result = new HashMap<>();
        result.put("ok", true);
        result.put("tool", toolName);
        result.put("message", message);
        return result;
    }

    private Map<String, Object> toolError(String toolName, String message) {
        Map<String, Object> result = new HashMap<>();
        result.put("ok", false);
        result.put("tool", toolName);
        result.put("message", message);
        return result;
    }

    private Result<Map<String, Object>> success(String answer, List<Map<String, Object>> actions) {
        Map<String, Object> data = new HashMap<>();
        data.put("answer", answer);
        data.put("actions", actions);
        return Result.success(data);
    }

    private String buildFallbackAnswer(List<Map<String, Object>> actions) {
        if (actions.isEmpty()) {
            return "已处理完成。";
        }
        return String.valueOf(actions.get(actions.size() - 1).getOrDefault("message", "已处理完成。"));
    }

    private String requiredText(JsonNode args, String field, String errorMessage) {
        String value = optionalText(args, field, "");
        if (value.isBlank()) {
            throw new IllegalArgumentException(errorMessage);
        }
        return value;
    }

    private String optionalText(JsonNode args, String field, String defaultValue) {
        JsonNode value = args.path(field);
        if (value.isMissingNode() || value.isNull()) {
            return defaultValue;
        }
        return value.asText(defaultValue).trim();
    }

    private String nowText() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
    }

    private String generateInviteCode(int length) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        Random random = new Random();
        for (int i = 0; i < length; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    private String normalizeChatApiUrl(String rawUrl) {
        String url = rawUrl.trim();
        while (url.endsWith("/")) {
            url = url.substring(0, url.length() - 1);
        }
        if (url.endsWith("/chat/completions") || url.endsWith("/completions")) {
            return url;
        }
        if (url.endsWith("/v1")) {
            return url + "/chat/completions";
        }
        return url + "/v1/chat/completions";
    }

    private boolean looksLikeHtml(String responseBody) {
        String text = responseBody.stripLeading().toLowerCase();
        return text.startsWith("<!doctype html") || text.startsWith("<html") || text.startsWith("<head") || text.startsWith("<body");
    }

    private String limitText(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }
        return text.length() > 500 ? text.substring(0, 500) + "..." : text;
    }

    private String extractAnswer(JsonNode root) {
        JsonNode content = root.path("choices").path(0).path("message").path("content");
        if (!content.isMissingNode() && !content.isNull()) {
            return content.asText("").trim();
        }
        JsonNode text = root.path("choices").path(0).path("text");
        if (!text.isMissingNode() && !text.isNull()) {
            return text.asText("").trim();
        }
        JsonNode outputText = root.path("output_text");
        if (!outputText.isMissingNode() && !outputText.isNull()) {
            return outputText.asText("").trim();
        }
        return "";
    }

    private record ResolvedUser(String identify, String userId) {}

    public static class ChatRequest {
        private String question;
        private List<AiMessage> messages;
        private UserContext user;

        public String getQuestion() {
            return question;
        }

        public void setQuestion(String question) {
            this.question = question;
        }

        public List<AiMessage> getMessages() {
            return messages;
        }

        public void setMessages(List<AiMessage> messages) {
            this.messages = messages;
        }

        public UserContext getUser() {
            return user;
        }

        public void setUser(UserContext user) {
            this.user = user;
        }
    }

    public static class UserContext {
        private String id;
        private String identify;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getIdentify() {
            return identify;
        }

        public void setIdentify(String identify) {
            this.identify = identify;
        }
    }

    public static class AiMessage {
        private String role;
        private String content;

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }
}
