package com.artifactcomparator.service;

import com.artifactcomparator.dto.StudyCreateDTO;
import com.artifactcomparator.dto.StudyEnrollmentDTO;
import com.artifactcomparator.dto.StudyResponseDTO;
import com.artifactcomparator.dto.StudyUpdateDTO;
import com.artifactcomparator.model.Study;
import com.artifactcomparator.model.Study.StudyStatus;
import com.artifactcomparator.model.StudyEnrollment;
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.StudyEnrollmentRepository;
import com.artifactcomparator.repository.StudyRepository;
import com.artifactcomparator.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudyService {
    
    private final StudyRepository studyRepository;
    private final UserRepository userRepository;
    private final StudyEnrollmentRepository enrollmentRepository;
    
    @Transactional
    public StudyResponseDTO createStudy(StudyCreateDTO studyCreateDTO) {
        User researcher = getCurrentUser();
        
        if (!researcher.getRole().equals(User.Role.RESEARCHER)) {
            throw new IllegalStateException("Only researchers can create studies");
        }
        
        // Validate start date is not in the past
        if (studyCreateDTO.getStartDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Start date cannot be in the past");
        }
        
        // Validate end date is after start date
        if (studyCreateDTO.getEndDate() != null && 
            studyCreateDTO.getEndDate().isBefore(studyCreateDTO.getStartDate())) {
            throw new IllegalArgumentException("End date must be after start date");
        }
        
        Study study = new Study();
        study.setTitle(studyCreateDTO.getTitle());
        study.setDescription(studyCreateDTO.getDescription());
        study.setObjective(studyCreateDTO.getObjective());
        study.setStartDate(studyCreateDTO.getStartDate());
        study.setEndDate(studyCreateDTO.getEndDate());
        study.setStatus(StudyStatus.DRAFT);
        study.setResearcher(researcher);
        study.setComparisonType(studyCreateDTO.getComparisonType());
        study.setBlindedMode(studyCreateDTO.getBlindedMode() != null ? studyCreateDTO.getBlindedMode() : false);
        study.setMaxParticipants(studyCreateDTO.getMaxParticipants());
        
        // Convert evaluation criteria list to comma-separated string
        if (studyCreateDTO.getEvaluationCriteria() != null && !studyCreateDTO.getEvaluationCriteria().isEmpty()) {
            study.setEvaluationCriteria(String.join(",", studyCreateDTO.getEvaluationCriteria()));
        }
        
        Study savedStudy = studyRepository.save(study);
        return convertToResponseDTO(savedStudy);
    }
    
    @Transactional
    public StudyResponseDTO updateStudy(Long studyId, StudyUpdateDTO studyUpdateDTO) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new IllegalArgumentException("Study not found"));
        
        User currentUser = getCurrentUser();
        
        // Check if user is the owner of the study
        if (!study.getResearcher().getId().equals(currentUser.getId())) {
            throw new IllegalStateException("You can only update your own studies");
        }
        
        study.setTitle(studyUpdateDTO.getTitle());
        study.setDescription(studyUpdateDTO.getDescription());
        study.setObjective(studyUpdateDTO.getObjective());
        
        if (studyUpdateDTO.getStartDate() != null) {
            study.setStartDate(studyUpdateDTO.getStartDate());
        }
        
        study.setEndDate(studyUpdateDTO.getEndDate());
        study.setComparisonType(studyUpdateDTO.getComparisonType());
        study.setBlindedMode(studyUpdateDTO.getBlindedMode());
        study.setMaxParticipants(studyUpdateDTO.getMaxParticipants());
        
        // Convert evaluation criteria list to comma-separated string
        if (studyUpdateDTO.getEvaluationCriteria() != null) {
            study.setEvaluationCriteria(String.join(",", studyUpdateDTO.getEvaluationCriteria()));
        }
        
        // Update status if provided
        if (studyUpdateDTO.getStatus() != null) {
            try {
                StudyStatus newStatus = StudyStatus.valueOf(studyUpdateDTO.getStatus().toUpperCase());
                study.setStatus(newStatus);
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid study status: " + studyUpdateDTO.getStatus());
            }
        }
        
        Study updatedStudy = studyRepository.save(study);
        return convertToResponseDTO(updatedStudy);
    }
    
    @Transactional(readOnly = true)
    public StudyResponseDTO getStudyById(Long studyId) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new IllegalArgumentException("Study not found"));
        
        return convertToResponseDTO(study);
    }
    
    @Transactional(readOnly = true)
    public List<StudyResponseDTO> getAllStudies() {
        return studyRepository.findAll().stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<StudyResponseDTO> getMyStudies() {
        User researcher = getCurrentUser();
        return studyRepository.findByResearcherId(researcher.getId()).stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<StudyResponseDTO> getStudiesByStatus(String status) {
        try {
            StudyStatus studyStatus = StudyStatus.valueOf(status.toUpperCase());
            User researcher = getCurrentUser();
            return studyRepository.findByResearcherIdAndStatus(researcher.getId(), studyStatus).stream()
                    .map(this::convertToResponseDTO)
                    .collect(Collectors.toList());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid study status: " + status);
        }
    }
    
    @Transactional(readOnly = true)
    public List<StudyResponseDTO> getActiveStudies() {
        LocalDate now = LocalDate.now();
        return studyRepository.findByStatus(StudyStatus.ACTIVE).stream()
                .filter(study -> !study.getStartDate().isAfter(now))
                .filter(study -> study.getEndDate() == null || !study.getEndDate().isBefore(now))
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public void deleteStudy(Long studyId) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new IllegalArgumentException("Study not found"));
        
        User currentUser = getCurrentUser();
        
        // Check if user is the owner of the study
        if (!study.getResearcher().getId().equals(currentUser.getId())) {
            throw new IllegalStateException("You can only delete your own studies");
        }
        
        studyRepository.delete(study);
    }
    
    @Transactional(readOnly = true)
    public List<StudyEnrollmentDTO> getMyAssignedStudies() {
        User participant = getCurrentUser();
        return enrollmentRepository.findByParticipantId(participant.getId()).stream()
                .map(this::convertToEnrollmentDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional(readOnly = true)
    public List<StudyEnrollmentDTO> getMyCompletedStudies() {
        User participant = getCurrentUser();
        return enrollmentRepository.findByParticipantIdAndStatus(participant.getId(), StudyEnrollment.EnrollmentStatus.COMPLETED).stream()
                .map(this::convertToEnrollmentDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public StudyResponseDTO publishStudy(Long studyId) {
        Study study = studyRepository.findById(studyId)
                .orElseThrow(() -> new IllegalArgumentException("Study not found"));
        
        User currentUser = getCurrentUser();
        
        // Check if user is the owner of the study
        if (!study.getResearcher().getId().equals(currentUser.getId())) {
            throw new IllegalStateException("You can only publish your own studies");
        }
        
        // Only draft studies can be published
        if (study.getStatus() != StudyStatus.DRAFT) {
            throw new IllegalStateException("Only draft studies can be published");
        }
        
        study.setStatus(StudyStatus.ACTIVE);
        Study publishedStudy = studyRepository.save(study);
        return convertToResponseDTO(publishedStudy);
    }
    
    private StudyResponseDTO convertToResponseDTO(Study study) {
        StudyResponseDTO dto = new StudyResponseDTO();
        dto.setId(study.getId());
        dto.setTitle(study.getTitle());
        dto.setDescription(study.getDescription());
        dto.setObjective(study.getObjective());
        dto.setStartDate(study.getStartDate());
        dto.setEndDate(study.getEndDate());
        dto.setStatus(study.getStatus().name());
        dto.setResearcherId(study.getResearcher().getId());
        dto.setResearcherName(study.getResearcher().getFullName());
        dto.setCreatedAt(study.getCreatedAt());
        dto.setUpdatedAt(study.getUpdatedAt());
        dto.setComparisonType(study.getComparisonType());
        dto.setBlindedMode(study.getBlindedMode());
        dto.setMaxParticipants(study.getMaxParticipants());
        
        // Convert comma-separated string to list
        if (study.getEvaluationCriteria() != null && !study.getEvaluationCriteria().isEmpty()) {
            dto.setEvaluationCriteria(Arrays.asList(study.getEvaluationCriteria().split(",")));
        }
        
        // Calculate days remaining
        LocalDate now = LocalDate.now();
        if (study.getEndDate() != null) {
            long daysRemaining = ChronoUnit.DAYS.between(now, study.getEndDate());
            dto.setDaysRemaining(daysRemaining);
        }
        
        // Check if study is currently active
        boolean isActive = study.getStatus() == StudyStatus.ACTIVE &&
                          !study.getStartDate().isAfter(now) &&
                          (study.getEndDate() == null || !study.getEndDate().isBefore(now));
        dto.setIsActive(isActive);
        
        // Check if participants can participate (start date has passed, not ended)
        boolean canParticipate = !study.getStartDate().isAfter(now) &&
                                (study.getEndDate() == null || !study.getEndDate().isBefore(now)) &&
                                study.getStatus() == StudyStatus.ACTIVE;
        dto.setCanParticipate(canParticipate);
        
        return dto;
    }
    
    private StudyEnrollmentDTO convertToEnrollmentDTO(StudyEnrollment enrollment) {
        StudyEnrollmentDTO dto = new StudyEnrollmentDTO();
        dto.setId(enrollment.getId());
        dto.setStudyId(enrollment.getStudy().getId());
        dto.setStudyTitle(enrollment.getStudy().getTitle());
        dto.setStudyDescription(enrollment.getStudy().getDescription());
        dto.setStatus(enrollment.getStatus().name());
        dto.setEnrolledAt(enrollment.getEnrolledAt());
        dto.setCompletedAt(enrollment.getCompletedAt());
        dto.setStartDate(enrollment.getStudy().getStartDate());
        dto.setEndDate(enrollment.getStudy().getEndDate());
        dto.setStudyStatus(enrollment.getStudy().getStatus().name());
        
        // Calculate progress (placeholder - can be enhanced with actual task completion)
        dto.setProgress(enrollment.getStatus() == StudyEnrollment.EnrollmentStatus.COMPLETED ? 100 : 50);
        
        // Calculate days remaining
        LocalDate now = LocalDate.now();
        if (enrollment.getStudy().getEndDate() != null) {
            long daysRemaining = ChronoUnit.DAYS.between(now, enrollment.getStudy().getEndDate());
            dto.setDaysRemaining(daysRemaining);
        }
        
        return dto;
    }
    
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalStateException("Current user not found"));
    }
}
