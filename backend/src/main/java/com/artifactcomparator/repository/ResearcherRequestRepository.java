package com.artifactcomparator.repository;

import com.artifactcomparator.model.ResearcherRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResearcherRequestRepository extends JpaRepository<ResearcherRequest, Long> {
    
    List<ResearcherRequest> findByStatus(ResearcherRequest.Status status);
    
    List<ResearcherRequest> findByUserId(Long userId);
    
    Optional<ResearcherRequest> findByUserIdAndStatus(Long userId, ResearcherRequest.Status status);
    
    Optional<ResearcherRequest> findFirstByUserIdOrderByRequestedAtDesc(Long userId);
}

