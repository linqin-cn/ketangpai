package com.ktp;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordTest {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String encodedPwd = encoder.encode("123456");
        System.out.println("123456 加密后的密文：");
        System.out.println(encodedPwd);
    }
}