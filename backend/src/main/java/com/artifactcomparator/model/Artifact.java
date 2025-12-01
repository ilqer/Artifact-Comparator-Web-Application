package com.artifactcomparator.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "artifact")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class Artifact {
    @Id
    @GeneratedValue
    private UUID id;

    private String originalFilename;
    private String storedFilename;
    private String contentType;
    private long sizeBytes;
    private String sha256;

    // Optional metadata
    private Integer width;     // images
    private Integer height;    // images
    private Integer pageCount; // pdfs

    @CreationTimestamp
    private Instant createdAt;

    // uploadedBy
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by_id")
    private User uploadedBy;

    // Optional: link to a study if you want (nullable)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "study_id")
    private Study study;
}
