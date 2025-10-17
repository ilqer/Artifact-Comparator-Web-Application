package com.artifactcomparator.config;

import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) throws Exception {
        // Create default admin if not exists
        if (!userRepository.existsByUsername("efe")) {
            User admin = new User();
            admin.setUsername("efe");
            admin.setEmail("efe@admin.com");
            admin.setPassword(passwordEncoder.encode("admin123")); // Change password here
            admin.setFullName("Efe Admin");
            admin.setRole(User.Role.ADMIN);
            admin.setActive(true);
            
            userRepository.save(admin);
            System.out.println("✅ Default admin user created - Username: efe, Password: admin123");
        } else {
            System.out.println("ℹ️ Admin user 'efe' already exists. Skipping creation.");
        }
    }
}