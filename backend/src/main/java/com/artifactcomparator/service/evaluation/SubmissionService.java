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
            "taskId", "taskTitle", "studyId", "studyTitle",
            "assignmentId", "participantId", "participantName", "participantEmail",
            "participantUsername", "status", "submitted",
            "assignedAt", "startedAt", "submittedAt",
            "timeSpentSeconds", "snapshotDecision", "snapshotExplanation",
            "snapshotConfidence", "annotationCount", "annotations"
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
