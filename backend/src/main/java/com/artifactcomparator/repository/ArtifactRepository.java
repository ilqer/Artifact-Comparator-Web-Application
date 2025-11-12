package com.artifactcomparator.repository;

import com.artifactcomparator.model.Artifact;
import com.artifactcomparator.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ArtifactRepository extends JpaRepository<Artifact, UUID> {
    List<Artifact> findByUploadedByOrderByCreatedAtDesc(User user);
    
    // NEW: Find duplicate by hash
    Optional<Artifact> findBySha256(String sha256);
    
    // NEW: Check if hash exists for a specific user
    Optional<Artifact> findBySha256AndUploadedBy(String sha256, User user);
}