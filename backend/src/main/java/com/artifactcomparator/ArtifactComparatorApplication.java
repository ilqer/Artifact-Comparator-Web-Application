package com.artifactcomparator;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ArtifactComparatorApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(ArtifactComparatorApplication.class, args);
    }
}