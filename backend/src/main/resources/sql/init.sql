-- 课堂派数据库初始化脚本
CREATE DATABASE IF NOT EXISTS ktp DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE ktp;

-- 教师表
CREATE TABLE IF NOT EXISTS teacher (
    tid VARCHAR(20) PRIMARY KEY,
    tphone VARCHAR(20) NOT NULL UNIQUE,
    temail VARCHAR(100),
    tpassword VARCHAR(100) NOT NULL,
    tname VARCHAR(50) NOT NULL,
    tcollege VARCHAR(50),
    timage VARCHAR(200)
);

-- 学生表
CREATE TABLE IF NOT EXISTS student (
    sid VARCHAR(20) PRIMARY KEY,
    sphone VARCHAR(20) NOT NULL UNIQUE,
    semail VARCHAR(100),
    spassword VARCHAR(100) NOT NULL,
    snum VARCHAR(20) NOT NULL,
    sname VARCHAR(50) NOT NULL,
    scollege VARCHAR(50),
    simage VARCHAR(200)
);

-- 课程表
CREATE TABLE IF NOT EXISTS course (
    cid VARCHAR(20) PRIMARY KEY,
    tid VARCHAR(20) NOT NULL,
    cname VARCHAR(100) NOT NULL,
    cdate VARCHAR(30) NOT NULL,
    cnum INT DEFAULT 0,
    invite VARCHAR(20) NOT NULL,
    archive INT DEFAULT 0 COMMENT '0:正常 1:归档 2:删除',
    FOREIGN KEY (tid) REFERENCES teacher(tid)
);

-- 教师-课程关系表
CREATE TABLE IF NOT EXISTS tc (
    tcid VARCHAR(20) PRIMARY KEY,
    tid VARCHAR(20) NOT NULL,
    cid VARCHAR(20) NOT NULL,
    tarchive INT DEFAULT 0,
    job INT DEFAULT 1 COMMENT '0:创建者 1:加入者',
    tsort INT DEFAULT 0,
    FOREIGN KEY (tid) REFERENCES teacher(tid),
    FOREIGN KEY (cid) REFERENCES course(cid)
);

-- 学生-课程关系表
CREATE TABLE IF NOT EXISTS sc (
    scid VARCHAR(20) PRIMARY KEY,
    sid VARCHAR(20) NOT NULL,
    cid VARCHAR(20) NOT NULL,
    grade FLOAT DEFAULT 0,
    sort INT DEFAULT 0,
    sarchive INT DEFAULT 0,
    FOREIGN KEY (sid) REFERENCES student(sid),
    FOREIGN KEY (cid) REFERENCES course(cid)
);

-- 教师布置的作业表
CREATE TABLE IF NOT EXISTS twork (
    twid VARCHAR(20) PRIMARY KEY,
    tid VARCHAR(20) NOT NULL,
    cid VARCHAR(20) NOT NULL,
    wtitle VARCHAR(100) NOT NULL,
    tcontent TEXT,
    tpublish DATE NOT NULL,
    deadline DATE NOT NULL,
    scale FLOAT DEFAULT 0,
    FOREIGN KEY (tid) REFERENCES teacher(tid),
    FOREIGN KEY (cid) REFERENCES course(cid)
);

-- 学生提交的作业表
CREATE TABLE IF NOT EXISTS swork (
    swid VARCHAR(20) PRIMARY KEY,
    twid VARCHAR(20) NOT NULL,
    sid VARCHAR(20) NOT NULL,
    scontent TEXT,
    spublish DATE NOT NULL,
    correct INT DEFAULT 0 COMMENT '0:未批改 1:已批改',
    score FLOAT DEFAULT 0,
    correction TEXT,
    FOREIGN KEY (twid) REFERENCES twork(twid),
    FOREIGN KEY (sid) REFERENCES student(sid)
);

-- 附件表
CREATE TABLE IF NOT EXISTS attachment (
    aid VARCHAR(20) PRIMARY KEY,
    twid VARCHAR(20) NOT NULL,
    tsid VARCHAR(20) NOT NULL,
    tid VARCHAR(20),
    filename VARCHAR(200) NOT NULL,
    filepath VARCHAR(500) NOT NULL,
    type INT DEFAULT 0 COMMENT '0:教师作业附件 1:学生提交附件',
    FOREIGN KEY (twid) REFERENCES twork(twid)
);

-- 课程资料表
CREATE TABLE IF NOT EXISTS course_file (
    fid VARCHAR(20) PRIMARY KEY,
    cid VARCHAR(20) NOT NULL,
    tid VARCHAR(20),
    filename VARCHAR(255) NOT NULL,
    filepath VARCHAR(500),
    upload_time VARCHAR(30) NOT NULL,
    type INT DEFAULT 0 COMMENT '0:附件资源 1:外链资源 2:文件夹',
    FOREIGN KEY (cid) REFERENCES course(cid)
);

-- 公告/消息表
CREATE TABLE IF NOT EXISTS message (
    mid VARCHAR(20) PRIMARY KEY,
    cid VARCHAR(20) NOT NULL,
    mtitle VARCHAR(100) NOT NULL,
    mcontent TEXT,
    mpublish DATE NOT NULL,
    FOREIGN KEY (cid) REFERENCES course(cid)
);

-- 话题表
CREATE TABLE IF NOT EXISTS topic (
    topic_id VARCHAR(20) PRIMARY KEY,
    cid VARCHAR(20) NOT NULL,
    user_id VARCHAR(20) NOT NULL,
    user_name VARCHAR(50) NOT NULL,
    identify VARCHAR(20) NOT NULL,
    title VARCHAR(100) NOT NULL,
    content TEXT,
    create_time VARCHAR(30) NOT NULL,
    FOREIGN KEY (cid) REFERENCES course(cid)
);

-- 话题回复表
CREATE TABLE IF NOT EXISTS topic_reply (
    reply_id VARCHAR(20) PRIMARY KEY,
    topic_id VARCHAR(20) NOT NULL,
    user_id VARCHAR(20) NOT NULL,
    user_name VARCHAR(50) NOT NULL,
    identify VARCHAR(20) NOT NULL,
    content TEXT,
    create_time VARCHAR(30) NOT NULL,
    FOREIGN KEY (topic_id) REFERENCES topic(topic_id)
);
