package com.artifactcomparator.service.evaluation;

import com.artifactcomparator.dto.evaluation.*;
import com.artifactcomparator.model.evaluation.*;
import com.artifactcomparator.repository.evaluation.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskAssignmentService {

    private final ParticipantTaskAssignmentRepository assignmentRepository;
    private final EvaluationTaskRepository taskRepository;
    private final EvaluationArtifactRepository artifactRepository;
    private final CriteriaItemRepository criteriaRepository;
    private final EvaluationDraftRepository draftRepository;
    private final ArtifactMappingService artifactMappingService;

    @Transactional(readOnly = true)
    public Page<AssignmentDTO> getMyAssignedTasks(Long participantId, Pageable pageable) {
        Page<ParticipantTaskAssignment> assignments = assignmentRepository
            .findByParticipantIdAndStatusIn(
                participantId,
                Arrays.asList(
                    ParticipantTaskAssignment.AssignmentStatus.PENDING,
                    ParticipantTaskAssignment.AssignmentStatus.IN_PROGRESS
                ),
                pageable
            );
        return assignments.map(this::convertToDTO);
    }

    @Transactional(readOnly = true)
    public EvaluationTaskDetailDTO getTaskDetails(Long assignmentId, Long participantId) {
        ParticipantTaskAssignment assignment = assignmentRepository
            .findByIdAndParticipantId(assignmentId, participantId)
            .orElseThrow(() -> new IllegalArgumentException("Assignment not found"));

        EvaluationTask task = assignment.getEvaluationTask();
        TaskType taskType = task.getTaskType();

        // Load artifacts
        List<com.artifactcomparator.dto.evaluation.artifact.ArtifactDTO> artifacts =
            artifactMappingService.getArtifactsForTask(task.getId());

        // Load criteria
        List<CriteriaItemDTO> criteria = getCriteriaForTaskType(taskType.getId());

        // Load existing draft if any
        DraftDataDTO draft = draftRepository.findByAssignmentId(assignmentId)
            .map(this::convertDraftToDTO)
            .orElse(null);

        return EvaluationTaskDetailDTO.builder()
            .assignment(convertToDTO(assignment))
            .task(convertTaskToDTO(task))
            .taskType(convertTaskTypeToDTO(taskType))
            .artifacts(artifacts)
            .criteria(criteria)
            .draft(draft)
            .build();
    }

    @Transactional
    public void startTask(Long assignmentId, Long participantId) {
        ParticipantTaskAssignment assignment = assignmentRepository
            .findByIdAndParticipantId(assignmentId, participantId)
            .orElseThrow(() -> new IllegalArgumentException("Assignment not found"));

        if (assignment.getStatus() == ParticipantTaskAssignment.AssignmentStatus.PENDING) {
            assignment.setStatus(ParticipantTaskAssignment.AssignmentStatus.IN_PROGRESS);
            assignment.setStartedAt(LocalDateTime.now());
            assignmentRepository.save(assignment);
        }
    }

    private List<CriteriaItemDTO> getCriteriaForTaskType(Long taskTypeId) {
        return criteriaRepository.findByTaskTypeId(taskTypeId).stream()
            .map(this::convertCriteriaToDTO)
            .toList();
    }

    private AssignmentDTO convertToDTO(ParticipantTaskAssignment assignment) {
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
            .solidJson(task.getSolidJson())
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

    private DraftDataDTO convertDraftToDTO(EvaluationDraft draft) {
        return DraftDataDTO.builder()
            .id(draft.getId())
            .assignmentId(draft.getAssignment().getId())
            .draftData(draft.getDraftData())
            .lastSavedAt(draft.getLastSavedAt())
            .build();
    }
}
