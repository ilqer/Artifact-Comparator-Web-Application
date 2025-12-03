package com.artifactcomparator.service.evaluation;

import com.artifactcomparator.dto.evaluation.SubmissionDTO;
import com.artifactcomparator.dto.evaluation.SubmissionRequestDTO;
import com.artifactcomparator.model.evaluation.*;
import com.artifactcomparator.repository.evaluation.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubmissionService {

    private final EvaluationSubmissionRepository submissionRepository;
    private final ParticipantTaskAssignmentRepository assignmentRepository;
    private final ScoreEntryRepository scoreEntryRepository;
    private final EvaluationAnnotationRepository annotationRepository;
    private final CriteriaItemRepository criteriaRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public SubmissionDTO submitEvaluation(Long assignmentId, SubmissionRequestDTO request, Long participantId) {
        ParticipantTaskAssignment assignment = assignmentRepository
            .findByIdAndParticipantId(assignmentId, participantId)
            .orElseThrow(() -> new IllegalArgumentException("Assignment not found"));

        if (assignment.getStatus() == ParticipantTaskAssignment.AssignmentStatus.SUBMITTED) {
            throw new IllegalStateException("Already submitted");
        }

        // Validate all required criteria are filled
        ValidationResult validation = validateSubmission(assignment);
        if (!validation.isValid()) {
            throw new SubmissionValidationException(validation.getErrors());
        }

        // Create submission record
        EvaluationSubmission submission = new EvaluationSubmission();
        submission.setAssignment(assignment);
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setTimeSpentSeconds(request.getTimeSpentSeconds());
        submission.setIsLocked(true);

        // Snapshot all data
        submission.setSubmissionData(createSubmissionSnapshot(assignment));
        submission.setValidationErrors(null); // No errors since validation passed

        submission = submissionRepository.save(submission);

        // Update assignment status
        assignment.setStatus(ParticipantTaskAssignment.AssignmentStatus.SUBMITTED);
        assignment.setSubmittedAt(LocalDateTime.now());
        assignmentRepository.save(assignment);

        return convertToDTO(submission);
    }

    @Transactional(readOnly = true)
    public SubmissionDTO getSubmission(Long assignmentId, Long participantId) {
        ParticipantTaskAssignment assignment = assignmentRepository
            .findByIdAndParticipantId(assignmentId, participantId)
            .orElseThrow(() -> new IllegalArgumentException("Assignment not found"));

        return submissionRepository.findByAssignmentId(assignmentId)
            .map(this::convertToDTO)
            .orElse(null);
    }

    private ValidationResult validateSubmission(ParticipantTaskAssignment assignment) {
        ValidationResult result = new ValidationResult();

        EvaluationTask task = assignment.getEvaluationTask();
        TaskType taskType = task.getTaskType();

        // Get required criteria
        List<CriteriaItem> requiredCriteria = criteriaRepository
            .findByTaskTypeIdAndIsRequiredTrue(taskType.getId());

        // Get filled scores
        List<ScoreEntry> scores = scoreEntryRepository.findByAssignmentId(assignment.getId());
        Set<Long> filledCriteriaIds = scores.stream()
            .map(s -> s.getCriteriaItem().getId())
            .collect(Collectors.toSet());

        // Check missing required criteria
        for (CriteriaItem criteria : requiredCriteria) {
            if (!filledCriteriaIds.contains(criteria.getId())) {
                result.addError("Required field not filled: " + criteria.getName());
            }
        }

        return result;
    }

    private JsonNode createSubmissionSnapshot(ParticipantTaskAssignment assignment) {
        ObjectNode snapshot = objectMapper.createObjectNode();

        // Scores
        List<ScoreEntry> scores = scoreEntryRepository.findByAssignmentId(assignment.getId());
        ArrayNode scoresArray = objectMapper.createArrayNode();
        for (ScoreEntry score : scores) {
            ObjectNode scoreNode = objectMapper.createObjectNode();
            scoreNode.put("criteriaItemId", score.getCriteriaItem().getId());
            scoreNode.put("criteriaName", score.getCriteriaItem().getName());
            scoreNode.set("value", score.getValue());
            scoreNode.put("notes", score.getNotes());
            scoresArray.add(scoreNode);
        }
        snapshot.set("scores", scoresArray);

        // Annotations
        List<EvaluationAnnotation> annotations = annotationRepository.findByAssignmentId(assignment.getId());
        ArrayNode annotationsArray = objectMapper.createArrayNode();
        for (EvaluationAnnotation annotation : annotations) {
            ObjectNode annotationNode = objectMapper.createObjectNode();
            annotationNode.put("artifactId", annotation.getArtifactId().toString());
            annotationNode.put("panelNumber", annotation.getPanelNumber());
            annotationNode.put("type", annotation.getAnnotationType().name());
            annotationNode.put("content", annotation.getContent());
            annotationNode.put("startLine", annotation.getStartLine());
            annotationNode.put("endLine", annotation.getEndLine());
            annotationNode.put("color", annotation.getColor());
            annotationsArray.add(annotationNode);
        }
        snapshot.set("annotations", annotationsArray);

        // Metadata
        snapshot.put("assignmentId", assignment.getId());
        snapshot.put("taskId", assignment.getEvaluationTask().getId());
        snapshot.put("participantId", assignment.getParticipant().getId());
        snapshot.put("submittedAt", LocalDateTime.now().toString());

        return snapshot;
    }

    private SubmissionDTO convertToDTO(EvaluationSubmission submission) {
        return SubmissionDTO.builder()
            .id(submission.getId())
            .assignmentId(submission.getAssignment().getId())
            .submittedAt(submission.getSubmittedAt())
            .timeSpentSeconds(submission.getTimeSpentSeconds())
            .isLocked(submission.getIsLocked())
            .submissionData(submission.getSubmissionData())
            .validationErrors(submission.getValidationErrors())
            .build();
    }

    // Inner classes for validation
    public static class ValidationResult {
        private final List<String> errors = new ArrayList<>();

        public void addError(String error) {
            errors.add(error);
        }

        public boolean isValid() {
            return errors.isEmpty();
        }

        public List<String> getErrors() {
            return errors;
        }
    }

    public static class SubmissionValidationException extends RuntimeException {
        private final List<String> errors;

        public SubmissionValidationException(List<String> errors) {
            super("Submission validation failed: " + String.join(", ", errors));
            this.errors = errors;
        }

        public List<String> getErrors() {
            return errors;
        }
    }
}
