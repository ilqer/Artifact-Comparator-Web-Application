package com.artifactcomparator.controller;

import com.artifactcomparator.dto.StudyCreateDTO;
import com.artifactcomparator.dto.StudyResponseDTO;
import com.artifactcomparator.dto.StudyUpdateDTO;
import com.artifactcomparator.service.StudyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/studies")
@RequiredArgsConstructor
public class StudyController {
    
    private final StudyService studyService;
    
    @PostMapping
    public ResponseEntity<StudyResponseDTO> createStudy(@Valid @RequestBody StudyCreateDTO studyCreateDTO) {
        try {
            StudyResponseDTO createdStudy = studyService.createStudy(studyCreateDTO);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdStudy);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    @PutMapping("/{studyId}")
    public ResponseEntity<StudyResponseDTO> updateStudy(
            @PathVariable Long studyId,
            @Valid @RequestBody StudyUpdateDTO studyUpdateDTO) {
        try {
            StudyResponseDTO updatedStudy = studyService.updateStudy(studyId, studyUpdateDTO);
            return ResponseEntity.ok(updatedStudy);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    @GetMapping("/{studyId}")
    public ResponseEntity<StudyResponseDTO> getStudyById(@PathVariable Long studyId) {
        try {
            StudyResponseDTO study = studyService.getStudyById(studyId);
            return ResponseEntity.ok(study);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    @GetMapping
    public ResponseEntity<List<StudyResponseDTO>> getAllStudies() {
        List<StudyResponseDTO> studies = studyService.getAllStudies();
        return ResponseEntity.ok(studies);
    }
    
    @GetMapping("/my-studies")
    public ResponseEntity<List<StudyResponseDTO>> getMyStudies() {
        List<StudyResponseDTO> studies = studyService.getMyStudies();
        return ResponseEntity.ok(studies);
    }
    
    @GetMapping("/my-assigned-studies")
    public ResponseEntity<List<com.artifactcomparator.dto.StudyEnrollmentDTO>> getMyAssignedStudies() {
        List<com.artifactcomparator.dto.StudyEnrollmentDTO> studies = studyService.getMyAssignedStudies();
        return ResponseEntity.ok(studies);
    }
    
    @GetMapping("/my-completed-studies")
    public ResponseEntity<List<com.artifactcomparator.dto.StudyEnrollmentDTO>> getMyCompletedStudies() {
        List<com.artifactcomparator.dto.StudyEnrollmentDTO> studies = studyService.getMyCompletedStudies();
        return ResponseEntity.ok(studies);
    }
    
    @GetMapping("/status/{status}")
    public ResponseEntity<List<StudyResponseDTO>> getStudiesByStatus(@PathVariable String status) {
        try {
            List<StudyResponseDTO> studies = studyService.getStudiesByStatus(status);
            return ResponseEntity.ok(studies);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<StudyResponseDTO>> getActiveStudies() {
        List<StudyResponseDTO> studies = studyService.getActiveStudies();
        return ResponseEntity.ok(studies);
    }
    
    @DeleteMapping("/{studyId}")
    public ResponseEntity<Void> deleteStudy(@PathVariable Long studyId) {
        try {
            studyService.deleteStudy(studyId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    @PostMapping("/{studyId}/publish")
    public ResponseEntity<StudyResponseDTO> publishStudy(@PathVariable Long studyId) {
        try {
            StudyResponseDTO publishedStudy = studyService.publishStudy(studyId);
            return ResponseEntity.ok(publishedStudy);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    @GetMapping("/{studyId}/enrollments")
    public ResponseEntity<List<com.artifactcomparator.dto.StudyEnrollmentDTO>> getStudyEnrollments(@PathVariable Long studyId) {
        try {
            List<com.artifactcomparator.dto.StudyEnrollmentDTO> enrollments = studyService.getStudyEnrollments(studyId);
            return ResponseEntity.ok(enrollments);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    @GetMapping("/{studyId}/enrollment-stats")
    public ResponseEntity<com.artifactcomparator.dto.StudyEnrollmentStatsDTO> getStudyEnrollmentStats(@PathVariable Long studyId) {
        try {
            com.artifactcomparator.dto.StudyEnrollmentStatsDTO stats = studyService.getStudyEnrollmentStats(studyId);
            return ResponseEntity.ok(stats);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    @PostMapping("/{studyId}/enrollments")
    public ResponseEntity<com.artifactcomparator.dto.StudyEnrollmentDTO> enrollParticipant(
            @PathVariable Long studyId,
            @Valid @RequestBody com.artifactcomparator.dto.EnrollParticipantRequest request) {
        try {
            com.artifactcomparator.dto.StudyEnrollmentDTO enrollment = studyService.enrollParticipant(
                    studyId, 
                    request.getParticipantId()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(enrollment);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
    }
    
    @GetMapping("/{studyId}/available-participants")
    public ResponseEntity<List<com.artifactcomparator.dto.UserDTO>> getAvailableParticipants(@PathVariable Long studyId) {
        try {
            List<com.artifactcomparator.model.User> participants = studyService.getAvailableParticipants();
            // Filter out already enrolled participants
            List<com.artifactcomparator.dto.StudyEnrollmentDTO> enrollments = studyService.getStudyEnrollments(studyId);
            List<Long> enrolledParticipantIds = enrollments.stream()
                    .map(com.artifactcomparator.dto.StudyEnrollmentDTO::getParticipantId)
                    .collect(java.util.stream.Collectors.toList());
            
            List<com.artifactcomparator.dto.UserDTO> availableParticipants = participants.stream()
                    .filter(p -> !enrolledParticipantIds.contains(p.getId()))
                    .map(com.artifactcomparator.dto.UserDTO::fromEntity)
                    .collect(java.util.stream.Collectors.toList());
            
            return ResponseEntity.ok(availableParticipants);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
    
    @DeleteMapping("/{studyId}/enrollments/{enrollmentId}")
    public ResponseEntity<Void> unenrollParticipant(
            @PathVariable Long studyId,
            @PathVariable Long enrollmentId) {
        try {
            studyService.unenrollParticipant(studyId, enrollmentId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
    }
}
