package com.artifactcomparator.config;

import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) throws Exception {
        if (!userRepository.existsByUsername("efe")) {
            User admin = new User();
            admin.setUsername("efe");
            admin.setEmail("efe@admin.com");
            admin.setPassword(passwordEncoder.encode("efeefe123"));
            admin.setFullName("Efe Admin");
            admin.setRole(User.Role.ADMIN);
            admin.setActive(true);
            admin.setEmailVerified(true);
            userRepository.save(admin);
            logger.info("Default admin user created - Username: efe, Password: efeefe123");
        } else {
            logger.info("ℹ️ Admin user 'efe' already exists. Skipping creation.");
        }
    }
}