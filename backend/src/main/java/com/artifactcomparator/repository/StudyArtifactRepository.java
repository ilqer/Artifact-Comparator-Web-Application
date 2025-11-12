package com.artifactcomparator.repository;

import com.artifactcomparator.model.StudyArtifact;
import com.artifactcomparator.model.Study;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface StudyArtifactRepository extends JpaRepository<StudyArtifact, Long> {
    
    List<StudyArtifact> findByStudyOrderByDisplayOrderAsc(Study study);
    
    List<StudyArtifact> findByStudyIdOrderByDisplayOrderAsc(Long studyId);
    
    void deleteByStudy(Study study);
    
    boolean existsByStudyIdAndArtifactId(Long studyId, UUID artifactId);
}
