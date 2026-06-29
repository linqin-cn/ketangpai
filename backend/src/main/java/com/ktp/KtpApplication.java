package com.ktp;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.ktp.mapper")
public class KtpApplication {
    public static void main(String[] args) {
        SpringApplication.run(KtpApplication.class, args);
    }
}
