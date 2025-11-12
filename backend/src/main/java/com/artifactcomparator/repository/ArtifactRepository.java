package com.artifactcomparator.repository;

import com.artifactcomparator.model.Artifact;
import com.artifactcomparator.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ArtifactRepository extends JpaRepository<Artifact, UUID> {
    List<Artifact> findByUploadedByOrderByCreatedAtDesc(User user);
}
