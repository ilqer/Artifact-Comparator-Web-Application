package com.artifactcomparator.service.evaluation;

import com.artifactcomparator.dto.evaluation.*;
import com.artifactcomparator.dto.evaluation.artifact.ArtifactDTO;
import com.artifactcomparator.model.evaluation.*;
import com.artifactcomparator.repository.evaluation.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubmissionService {

    private final EvaluationSubmissionRepository submissionRepository;
    private final ParticipantTaskAssignmentRepository assignmentRepository;
    private final ScoreEntryRepository scoreEntryRepository;
    private final EvaluationAnnotationRepository annotationRepository;
    private final CriteriaItemRepository criteriaRepository;
    private final EvaluationTaskRepository evaluationTaskRepository;
    private final ArtifactMappingService artifactMappingService;
    private final ObjectMapper objectMapper;
    private static final Set<String> ALLOWED_CLONE_RELATIONSHIPS = Set.of(
        "EXACT_COPY",
        "RENAMED_COPY",
        "RESTRUCTURED_COPY",
        "DIFFERENT_IMPLEMENTATION",
        "NO_RELATION"
    );
    private static final Set<String> ALLOWED_BUG_SEVERITIES = Set.of(
        "Critical",
        "Major",
        "Moderate",
        "Minor",
        "Trivial"
    );
    private static final Set<String> ALLOWED_BUG_REPRODUCIBLE = Set.of(
        "YES",
        "NO",
        "UNCLEAR"
    );
    private static final Set<String> ALLOWED_BUG_CATEGORIES = Set.of(
        "UI Bug",
        "Functional Bug",
        "Performance Issue",
        "Security Issue",
        "Compatibility Issue",
        "Other"
    );
    private static final Set<String> ALLOWED_SOLID_PRINCIPLES = Set.of(
        "Single Responsibility Principle (SRP)",
        "Open/Closed Principle (OCP)",
        "Liskov Substitution Principle (LSP)",
        "Interface Segregation Principle (ISP)",
        "Dependency Inversion Principle (DIP)",
        "None / No Violation"
    );
    private static final Set<String> ALLOWED_SOLID_SEVERITY = Set.of(
        "Critical",
        "Major",
        "Moderate",
        "Minor",
        "Very Minor"
    );

    @Transactional
    public SubmissionDTO submitEvaluation(Long assignmentId, SubmissionRequestDTO request, Long participantId) {
        ParticipantTaskAssignment assignment = assignmentRepository
            .findByIdAndParticipantId(assignmentId, participantId)
            .orElseThrow(() -> new IllegalArgumentException("Assignment not found"));

        if (assignment.getStatus() == ParticipantTaskAssignment.AssignmentStatus.SUBMITTED) {
            throw new IllegalStateException("Already submitted");
        }

        // Validate all required criteria are filled
        ValidationResult validation = validateSubmission(assignment, request);
        if (!validation.isValid()) {
            throw new SubmissionValidationException(validation.getErrors());
        }

        // Create submission record
        EvaluationSubmission submission = new EvaluationSubmission();
        submission.setAssignment(assignment);
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setTimeSpentSeconds(request.getTimeSpentSeconds());
        submission.setIsLocked(true);
        submission.setSnapshotDecision(request.getSnapshotDecision());
        submission.setSnapshotExplanation(request.getSnapshotExplanation());
        submission.setSnapshotConfidence(request.getSnapshotConfidence());
        submission.setCloneRelationship(request.getCloneRelationship());
        submission.setCloneSimilarity(request.getCloneSimilarity());
        submission.setCloneNotes(request.getCloneNotes());
        submission.setBugSeverity(request.getBugSeverity());
        submission.setBugReproducible(request.getBugReproducible());
        submission.setBugCategory(request.getBugCategory());
        submission.setBugNotes(request.getBugNotes());
        submission.setSolidViolatedPrinciple(request.getSolidViolatedPrinciple());
        submission.setSolidViolationSeverity(request.getSolidViolationSeverity());
        submission.setSolidExplanation(request.getSolidExplanation());
        submission.setSolidSuggestedFix(request.getSolidSuggestedFix());

        // Snapshot all data
        submission.setSubmissionData(createSubmissionSnapshot(assignment, request));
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

    @Transactional(readOnly = true)
    public List<SubmissionReviewSummaryDTO> getTaskSubmissionSummaries(Long taskId, Long researcherId) {
        EvaluationTask task = getOwnedTask(taskId, researcherId);

        List<ParticipantTaskAssignment> assignments = assignmentRepository.findByEvaluationTaskId(taskId);
        Map<Long, EvaluationSubmission> submissionMap = submissionRepository
            .findByAssignmentEvaluationTaskId(taskId)
            .stream()
            .collect(Collectors.toMap(
                submission -> submission.getAssignment().getId(),
                Function.identity()
            ));

        return assignments.stream()
            .map(assignment -> buildSummaryDTO(task, assignment, submissionMap.get(assignment.getId())))
            .toList();
    }

    @Transactional(readOnly = true)
    public SubmissionReviewDetailDTO getSubmissionDetail(Long taskId, Long assignmentId, Long researcherId) {
        EvaluationTask task = getOwnedTask(taskId, researcherId);

        ParticipantTaskAssignment assignment = assignmentRepository.findById(assignmentId)
            .orElseThrow(() -> new IllegalArgumentException("Assignment not found"));

        if (!assignment.getEvaluationTask().getId().equals(taskId)) {
            throw new IllegalArgumentException("Assignment does not belong to this evaluation task");
        }

        SubmissionDTO submissionDTO = submissionRepository.findByAssignmentId(assignmentId)
            .map(this::convertToDTO)
            .orElse(null);

        List<ArtifactDTO> artifacts = artifactMappingService.getArtifactsForTask(taskId);
        List<CriteriaItemDTO> criteria = getCriteriaForTaskType(task.getTaskType().getId());
        List<ScoreEntryDTO> scores = scoreEntryRepository.findByAssignmentId(assignmentId).stream()
            .map(this::convertScoreToDTO)
            .toList();
        List<AnnotationDTO> annotations = annotationRepository.findByAssignmentId(assignmentId).stream()
            .map(this::convertAnnotationToDTO)
            .toList();

        return SubmissionReviewDetailDTO.builder()
            .assignment(convertAssignmentToDTO(assignment))
            .task(convertTaskToDTO(task))
            .taskType(convertTaskTypeToDTO(task.getTaskType()))
            .artifacts(artifacts)
            .criteria(criteria)
            .scores(scores)
            .annotations(annotations)
            .submission(submissionDTO)
            .studyId(task.getStudy() != null ? task.getStudy().getId() : null)
            .studyTitle(task.getStudy() != null ? task.getStudy().getTitle() : null)
            .participantEmail(assignment.getParticipant().getEmail())
            .participantUsername(assignment.getParticipant().getUsername())
            .snapshotDecision(submissionDTO != null ? submissionDTO.getSnapshotDecision() : null)
            .snapshotExplanation(submissionDTO != null ? submissionDTO.getSnapshotExplanation() : null)
            .snapshotConfidence(submissionDTO != null ? submissionDTO.getSnapshotConfidence() : null)
            .cloneRelationship(submissionDTO != null ? submissionDTO.getCloneRelationship() : null)
            .cloneSimilarity(submissionDTO != null ? submissionDTO.getCloneSimilarity() : null)
            .cloneNotes(submissionDTO != null ? submissionDTO.getCloneNotes() : null)
            .bugSeverity(submissionDTO != null ? submissionDTO.getBugSeverity() : null)
            .bugReproducible(submissionDTO != null ? submissionDTO.getBugReproducible() : null)
            .bugCategory(submissionDTO != null ? submissionDTO.getBugCategory() : null)
            .bugNotes(submissionDTO != null ? submissionDTO.getBugNotes() : null)
            .solidViolatedPrinciple(submissionDTO != null ? submissionDTO.getSolidViolatedPrinciple() : null)
            .solidViolationSeverity(submissionDTO != null ? submissionDTO.getSolidViolationSeverity() : null)
            .solidExplanation(submissionDTO != null ? submissionDTO.getSolidExplanation() : null)
            .solidSuggestedFix(submissionDTO != null ? submissionDTO.getSolidSuggestedFix() : null)
            .build();
    }

    @Transactional(readOnly = true)
    public SubmissionExportResult exportTaskSubmissions(Long taskId, Long researcherId, String format) {
        EvaluationTask task = getOwnedTask(taskId, researcherId);
        List<ParticipantTaskAssignment> assignments = assignmentRepository.findByEvaluationTaskId(taskId);
        Map<Long, EvaluationSubmission> submissionMap = submissionRepository
            .findByAssignmentEvaluationTaskId(taskId)
            .stream()
            .collect(Collectors.toMap(
                submission -> submission.getAssignment().getId(),
                Function.identity()
            ));

        List<Map<String, Object>> rows = new ArrayList<>();
        for (ParticipantTaskAssignment assignment : assignments) {
            EvaluationSubmission submission = submissionMap.get(assignment.getId());
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("taskId", taskId);
            row.put("taskTitle", task.getTitle());
            row.put("studyId", task.getStudy() != null ? task.getStudy().getId() : null);
            row.put("studyTitle", task.getStudy() != null ? task.getStudy().getTitle() : null);
            row.put("artifactType", task.getTaskType().getArtifactType().name());
            row.put("assignmentId", assignment.getId());
            row.put("participantId", assignment.getParticipant().getId());
            row.put("participantName", assignment.getParticipant().getFullName());
            row.put("participantEmail", assignment.getParticipant().getEmail());
            row.put("participantUsername", assignment.getParticipant().getUsername());
            row.put("status", assignment.getStatus().name());
            row.put("submitted", submission != null);
            row.put("assignedAt", assignment.getAssignedAt());
            row.put("startedAt", assignment.getStartedAt());
            row.put("submittedAt", assignment.getSubmittedAt());
            row.put("timeSpentSeconds", submission != null ? submission.getTimeSpentSeconds() : null);
            row.put("snapshotDecision", submission != null ? submission.getSnapshotDecision() : null);
            row.put("snapshotExplanation", submission != null ? submission.getSnapshotExplanation() : null);
            row.put("snapshotConfidence", submission != null ? submission.getSnapshotConfidence() : null);
            row.put("cloneRelationship", submission != null ? submission.getCloneRelationship() : null);
            row.put("cloneSimilarity", submission != null ? submission.getCloneSimilarity() : null);
            row.put("cloneNotes", submission != null ? submission.getCloneNotes() : null);
            row.put("bugSeverity", submission != null ? submission.getBugSeverity() : null);
            row.put("bugReproducible", submission != null ? submission.getBugReproducible() : null);
            row.put("bugCategory", submission != null ? submission.getBugCategory() : null);
            row.put("bugNotes", submission != null ? submission.getBugNotes() : null);
            row.put("solidViolatedPrinciple", submission != null ? submission.getSolidViolatedPrinciple() : null);
            row.put("solidViolationSeverity", submission != null ? submission.getSolidViolationSeverity() : null);
            row.put("solidExplanation", submission != null ? submission.getSolidExplanation() : null);
            row.put("solidSuggestedFix", submission != null ? submission.getSolidSuggestedFix() : null);

            List<Map<String, Object>> annotationSummaries = annotationRepository.findByAssignmentId(assignment.getId()).stream()
                .map(annotation -> {
                    Map<String, Object> annotationMap = new LinkedHashMap<>();
                    annotationMap.put("type", annotation.getAnnotationType().name());
                    annotationMap.put("panelNumber", annotation.getPanelNumber());
                    annotationMap.put("content", annotation.getContent());
                    return annotationMap;
                })
                .toList();

            row.put("annotations", annotationSummaries);
            row.put("annotationCount", annotationSummaries.size());

            rows.add(row);
        }

        try {
            if ("json".equalsIgnoreCase(format)) {
                byte[] data = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsBytes(rows);
                return new SubmissionExportResult(
                    data,
                    buildExportFileName(taskId, "json"),
                    "application/json"
                );
            }

            String csv = convertRowsToCsv(rows);
            return new SubmissionExportResult(
                csv.getBytes(StandardCharsets.UTF_8),
                buildExportFileName(taskId, "csv"),
                "text/csv"
            );
        } catch (Exception e) {
            throw new IllegalStateException("Failed to export submissions", e);
        }
    }

    private ValidationResult validateSubmission(ParticipantTaskAssignment assignment, SubmissionRequestDTO request) {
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

        if (taskType.getArtifactType() == TaskType.ArtifactType.SNAPSHOT) {
            String decision = request.getSnapshotDecision();
            if (decision == null || decision.isBlank()) {
                result.addError("Snapshot decision is required");
            } else if (!decision.equals("BUG") && !decision.equals("EXPECTED_CHANGE")) {
                result.addError("Invalid snapshot decision value");
            }
        }

        if (taskType.getArtifactType() == TaskType.ArtifactType.CODE_CLONE) {
            String relationship = request.getCloneRelationship();
            if (relationship == null || relationship.isBlank()) {
                result.addError("Clone relationship is required");
            } else if (!ALLOWED_CLONE_RELATIONSHIPS.contains(relationship)) {
                result.addError("Invalid clone relationship value");
            }

            Double similarity = request.getCloneSimilarity();
            if (similarity != null && (similarity < 0 || similarity > 100)) {
                result.addError("Similarity score must be between 0 and 100");
            }
        }

        if (taskType.getArtifactType() == TaskType.ArtifactType.BUG_REPORT) {
            String severity = request.getBugSeverity();
            if (severity == null || severity.isBlank()) {
                result.addError("Bug severity is required");
            } else if (!ALLOWED_BUG_SEVERITIES.contains(severity)) {
                result.addError("Invalid bug severity value");
            }

            String reproducible = request.getBugReproducible();
            if (reproducible == null || reproducible.isBlank()) {
                result.addError("Reproducibility selection is required");
            } else if (!ALLOWED_BUG_REPRODUCIBLE.contains(reproducible)) {
                result.addError("Invalid reproducibility value");
            }

            if (request.getBugCategory() != null && !request.getBugCategory().isBlank()) {
                if (!ALLOWED_BUG_CATEGORIES.contains(request.getBugCategory())) {
                    result.addError("Invalid bug category value");
                }
            }
        }

        if (taskType.getArtifactType() == TaskType.ArtifactType.SOLID_VIOLATION) {
            String principle = request.getSolidViolatedPrinciple();
            if (principle == null || principle.isBlank()) {
                result.addError("SOLID principle selection is required");
            } else if (!ALLOWED_SOLID_PRINCIPLES.contains(principle)) {
                result.addError("Invalid SOLID principle value");
            }

            if (request.getSolidViolationSeverity() != null && !request.getSolidViolationSeverity().isBlank()) {
                if (!ALLOWED_SOLID_SEVERITY.contains(request.getSolidViolationSeverity())) {
                    result.addError("Invalid SOLID violation severity");
                }
            }
        }

        return result;
    }

    private JsonNode createSubmissionSnapshot(ParticipantTaskAssignment assignment, SubmissionRequestDTO request) {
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
        if (request.getSnapshotDecision() != null) {
            snapshot.put("snapshotDecision", request.getSnapshotDecision());
        }
        if (request.getSnapshotExplanation() != null) {
            snapshot.put("snapshotExplanation", request.getSnapshotExplanation());
        }
        if (request.getSnapshotConfidence() != null) {
            snapshot.put("snapshotConfidence", request.getSnapshotConfidence());
        }
        if (request.getCloneRelationship() != null) {
            snapshot.put("cloneRelationship", request.getCloneRelationship());
        }
        if (request.getCloneSimilarity() != null) {
            snapshot.put("cloneSimilarity", request.getCloneSimilarity());
        }
        if (request.getCloneNotes() != null) {
            snapshot.put("cloneNotes", request.getCloneNotes());
        }
        if (request.getBugSeverity() != null) {
            snapshot.put("bugSeverity", request.getBugSeverity());
        }
        if (request.getBugReproducible() != null) {
            snapshot.put("bugReproducible", request.getBugReproducible());
        }
        if (request.getBugCategory() != null) {
            snapshot.put("bugCategory", request.getBugCategory());
        }
        if (request.getBugNotes() != null) {
            snapshot.put("bugNotes", request.getBugNotes());
        }
        if (request.getSolidViolatedPrinciple() != null) {
            snapshot.put("solidViolatedPrinciple", request.getSolidViolatedPrinciple());
        }
        if (request.getSolidViolationSeverity() != null) {
            snapshot.put("solidViolationSeverity", request.getSolidViolationSeverity());
        }
        if (request.getSolidExplanation() != null) {
            snapshot.put("solidExplanation", request.getSolidExplanation());
        }
        if (request.getSolidSuggestedFix() != null) {
            snapshot.put("solidSuggestedFix", request.getSolidSuggestedFix());
        }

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
            .snapshotDecision(submission.getSnapshotDecision())
            .snapshotExplanation(submission.getSnapshotExplanation())
            .snapshotConfidence(submission.getSnapshotConfidence())
            .cloneRelationship(submission.getCloneRelationship())
            .cloneSimilarity(submission.getCloneSimilarity())
            .cloneNotes(submission.getCloneNotes())
            .bugSeverity(submission.getBugSeverity())
            .bugReproducible(submission.getBugReproducible())
            .bugCategory(submission.getBugCategory())
            .bugNotes(submission.getBugNotes())
            .solidViolatedPrinciple(submission.getSolidViolatedPrinciple())
            .solidViolationSeverity(submission.getSolidViolationSeverity())
            .solidExplanation(submission.getSolidExplanation())
            .solidSuggestedFix(submission.getSolidSuggestedFix())
            .build();
    }

    private SubmissionReviewSummaryDTO buildSummaryDTO(
        EvaluationTask task,
        ParticipantTaskAssignment assignment,
        EvaluationSubmission submission
    ) {
        return SubmissionReviewSummaryDTO.builder()
            .assignmentId(assignment.getId())
            .submissionId(submission != null ? submission.getId() : null)
            .taskId(task.getId())
            .taskTitle(task.getTitle())
            .studyId(task.getStudy() != null ? task.getStudy().getId() : null)
            .studyTitle(task.getStudy() != null ? task.getStudy().getTitle() : null)
            .artifactType(task.getTaskType().getArtifactType().name())
            .participantId(assignment.getParticipant().getId())
            .participantName(assignment.getParticipant().getFullName())
            .participantEmail(assignment.getParticipant().getEmail())
            .participantUsername(assignment.getParticipant().getUsername())
            .status(assignment.getStatus().name())
            .assignedAt(assignment.getAssignedAt())
            .startedAt(assignment.getStartedAt())
            .dueDate(assignment.getDueDate())
            .submittedAt(assignment.getSubmittedAt())
            .timeSpentSeconds(submission != null ? submission.getTimeSpentSeconds() : null)
            .submitted(submission != null)
            .snapshotDecision(submission != null ? submission.getSnapshotDecision() : null)
            .snapshotExplanation(submission != null ? submission.getSnapshotExplanation() : null)
            .snapshotConfidence(submission != null ? submission.getSnapshotConfidence() : null)
            .cloneRelationship(submission != null ? submission.getCloneRelationship() : null)
            .cloneSimilarity(submission != null ? submission.getCloneSimilarity() : null)
            .cloneNotes(submission != null ? submission.getCloneNotes() : null)
            .bugSeverity(submission != null ? submission.getBugSeverity() : null)
            .bugReproducible(submission != null ? submission.getBugReproducible() : null)
            .bugCategory(submission != null ? submission.getBugCategory() : null)
            .bugNotes(submission != null ? submission.getBugNotes() : null)
            .solidViolatedPrinciple(submission != null ? submission.getSolidViolatedPrinciple() : null)
            .solidViolationSeverity(submission != null ? submission.getSolidViolationSeverity() : null)
            .solidExplanation(submission != null ? submission.getSolidExplanation() : null)
            .solidSuggestedFix(submission != null ? submission.getSolidSuggestedFix() : null)
            .annotationCount((int) annotationRepository.countByAssignmentId(assignment.getId()))
            .build();
    }

    private EvaluationTask getOwnedTask(Long taskId, Long researcherId) {
        EvaluationTask task = evaluationTaskRepository.findById(taskId)
            .orElseThrow(() -> new IllegalArgumentException("Evaluation task not found"));

        if (task.getCreatedBy() == null || !task.getCreatedBy().getId().equals(researcherId)) {
            throw new IllegalStateException("You are not authorized to view submissions for this task");
        }

        return task;
    }

    private AssignmentDTO convertAssignmentToDTO(ParticipantTaskAssignment assignment) {
        EvaluationTask task = assignment.getEvaluationTask();
        return AssignmentDTO.builder()
            .id(assignment.getId())
            .evaluationTaskId(task.getId())
            .taskTitle(task.getTitle())
            .taskDescription(task.getDescription())
            .participantId(assignment.getParticipant().getId())
            .participantName(assignment.getParticipant().getFullName())
            .participantEmail(assignment.getParticipant().getEmail())
            .participantUsername(assignment.getParticipant().getUsername())
            .status(assignment.getStatus().name())
            .assignedAt(assignment.getAssignedAt())
            .dueDate(assignment.getDueDate())
            .startedAt(assignment.getStartedAt())
            .submittedAt(assignment.getSubmittedAt())
            .taskTypeName(task.getTaskType().getName())
            .layoutMode(task.getTaskType().getLayoutMode().name())
            .comparisonMode(task.getTaskType().getComparisonMode().name())
            .build();
    }

    private EvaluationTaskDTO convertTaskToDTO(EvaluationTask task) {
        return EvaluationTaskDTO.builder()
            .id(task.getId())
            .taskTypeId(task.getTaskType().getId())
            .studyId(task.getStudy() != null ? task.getStudy().getId() : null)
            .title(task.getTitle())
            .description(task.getDescription())
            .instructions(task.getInstructions())
            .status(task.getStatus().name())
            .dueDate(task.getDueDate())
            .createdById(task.getCreatedBy() != null ? task.getCreatedBy().getId() : null)
            .createdByName(task.getCreatedBy() != null ? task.getCreatedBy().getFullName() : null)
            .createdAt(task.getCreatedAt())
            .updatedAt(task.getUpdatedAt())
            .cloneOriginalCodeContent(task.getCloneOriginalCodeContent())
            .cloneCloneCodeContent(task.getCloneCloneCodeContent())
            .bugReportJson(task.getBugReportJson())
            .build();
    }

    private TaskTypeDTO convertTaskTypeToDTO(TaskType taskType) {
        return TaskTypeDTO.builder()
            .id(taskType.getId())
            .name(taskType.getName())
            .artifactType(taskType.getArtifactType().name())
            .layoutMode(taskType.getLayoutMode().name())
            .comparisonMode(taskType.getComparisonMode().name())
            .description(taskType.getDescription())
            .createdById(taskType.getCreatedBy() != null ? taskType.getCreatedBy().getId() : null)
            .createdByName(taskType.getCreatedBy() != null ? taskType.getCreatedBy().getFullName() : null)
            .createdAt(taskType.getCreatedAt())
            .build();
    }

    private List<CriteriaItemDTO> getCriteriaForTaskType(Long taskTypeId) {
        return criteriaRepository.findByTaskTypeId(taskTypeId).stream()
            .map(this::convertCriteriaToDTO)
            .toList();
    }

    private CriteriaItemDTO convertCriteriaToDTO(CriteriaItem item) {
        return CriteriaItemDTO.builder()
            .id(item.getId())
            .criteriaSetId(item.getCriteriaSet().getId())
            .name(item.getName())
            .criterionType(item.getCriterionType().name())
            .scaleType(item.getScaleType() != null ? item.getScaleType().name() : null)
            .isRequired(item.getIsRequired())
            .weight(item.getWeight())
            .options(item.getOptions())
            .displayOrder(item.getDisplayOrder())
            .build();
    }

    private ScoreEntryDTO convertScoreToDTO(ScoreEntry entry) {
        return ScoreEntryDTO.builder()
            .id(entry.getId())
            .assignmentId(entry.getAssignment().getId())
            .criteriaItemId(entry.getCriteriaItem().getId())
            .value(entry.getValue())
            .notes(entry.getNotes())
            .createdAt(entry.getCreatedAt())
            .updatedAt(entry.getUpdatedAt())
            .build();
    }

    private AnnotationDTO convertAnnotationToDTO(EvaluationAnnotation annotation) {
        return AnnotationDTO.builder()
            .id(annotation.getId())
            .assignmentId(annotation.getAssignment().getId())
            .artifactId(annotation.getArtifactId())
            .panelNumber(annotation.getPanelNumber())
            .annotationType(annotation.getAnnotationType().name())
            .content(annotation.getContent())
            .startLine(annotation.getStartLine())
            .endLine(annotation.getEndLine())
            .startOffset(annotation.getStartOffset())
            .endOffset(annotation.getEndOffset())
            .color(annotation.getColor())
            .tags(annotation.getTags())
            .createdAt(annotation.getCreatedAt())
            .updatedAt(annotation.getUpdatedAt())
            .build();
    }

    private String buildExportFileName(Long taskId, String extension) {
        return "evaluation-task-" + taskId + "-submissions." + extension;
    }

    private String convertRowsToCsv(List<Map<String, Object>> rows) throws Exception {
        String[] headers = {
            "taskId", "taskTitle", "studyId", "studyTitle", "artifactType",
            "assignmentId", "participantId", "participantName", "participantEmail",
            "participantUsername", "status", "submitted",
            "assignedAt", "startedAt", "submittedAt",
            "timeSpentSeconds", "snapshotDecision", "snapshotExplanation",
            "snapshotConfidence", "cloneRelationship", "cloneSimilarity", "cloneNotes",
            "bugSeverity", "bugReproducible", "bugCategory", "bugNotes",
            "solidViolatedPrinciple", "solidViolationSeverity", "solidExplanation", "solidSuggestedFix",
            "annotationCount", "annotations"
        };

        StringBuilder builder = new StringBuilder();
        builder.append(String.join(",", headers)).append("\n");

        for (Map<String, Object> row : rows) {
            for (int i = 0; i < headers.length; i++) {
                String key = headers[i];
                Object value = row.get(key);
                if ("annotations".equals(key)) {
                    value = objectMapper.writeValueAsString(row.get("annotations"));
                }
                builder.append(escapeCsv(value));
                if (i < headers.length - 1) {
                    builder.append(",");
                }
            }
            builder.append("\n");
        }

        return builder.toString();
    }

    private String escapeCsv(Object value) {
        if (value == null) {
            return "";
        }
        String stringValue = value.toString();
        if (stringValue.contains(",") || stringValue.contains("\"") || stringValue.contains("\n")) {
            stringValue = stringValue.replace("\"", "\"\"");
            return "\"" + stringValue + "\"";
        }
        return stringValue;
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
