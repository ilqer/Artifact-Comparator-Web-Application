package com.artifactcomparator.dto;

import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ArtifactResponseDTO {
    private UUID id;
    private String originalFilename;
    private String contentType;
    private long sizeBytes;
    private String sha256;
    private Integer width;
    private Integer height;
    private Integer pageCount;
    private Instant createdAt;
    
    // NEW: Flag to indicate if this is a duplicate
    private Boolean duplicate;
}