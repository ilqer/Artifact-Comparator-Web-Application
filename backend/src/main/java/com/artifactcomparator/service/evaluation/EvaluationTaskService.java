package com.artifactcomparator.service.evaluation;

import com.artifactcomparator.dto.evaluation.*;
import com.artifactcomparator.model.User;
import com.artifactcomparator.model.evaluation.*;
import com.artifactcomparator.model.evaluation.artifact.*;
import com.artifactcomparator.repository.UserRepository;
import com.artifactcomparator.repository.evaluation.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EvaluationTaskService {

    private final EvaluationTaskRepository taskRepository;
    private final TaskTypeRepository taskTypeRepository;
    private final EvaluationArtifactRepository artifactRepository;
    private final BugReportArtifactRepository bugReportRepository;
    private final CodeCloneArtifactRepository codeCloneRepository;
    private final SolidViolationArtifactRepository solidViolationRepository;
    private final SnapshotArtifactRepository snapshotRepository;
    private final ParticipantTaskAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final com.artifactcomparator.service.NotificationService notificationService;

    @Transactional
    public EvaluationTaskDTO createTask(EvaluationTaskCreateDTO dto, Long createdById) {
        // Get creator and task type
        User creator = userRepository.findById(createdById)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));
        TaskType taskType = taskTypeRepository.findById(dto.getTaskTypeId())
            .orElseThrow(() -> new IllegalArgumentException("Task type not found"));

        // Create evaluation task
        EvaluationTask task = new EvaluationTask();
        task.setTaskType(taskType);
        task.setTitle(dto.getTitle());
        task.setDescription(dto.getDescription());
        task.setInstructions(dto.getInstructions());
        task.setStatus(EvaluationTask.TaskStatus.ACTIVE);
        task.setDueDate(dto.getDueDate());
        task.setCreatedBy(creator);

        task = taskRepository.save(task);
        System.out.println("Created task with ID: " + task.getId() + ", DueDate: " + dto.getDueDate());

        // Create artifacts
        if (dto.getArtifacts() != null && !dto.getArtifacts().isEmpty()) {
            final EvaluationTask finalTask = task;
            int displayOrder = 1;

            for (var artifactDto : dto.getArtifacts()) {
                createArtifact(finalTask, artifactDto, displayOrder++);
            }
        }

        // Create assignments if participant IDs provided
        if (dto.getParticipantIds() != null && !dto.getParticipantIds().isEmpty()) {
            for (Long participantId : dto.getParticipantIds()) {
                createAssignment(task, participantId, createdById, dto.getDueDate());
            }
        }

        return convertToDTO(task);
    }

    private void createArtifact(EvaluationTask task, ArtifactCreateDTO artifactDto, int displayOrder) {
        // Create specific artifact type (JPA JOINED inheritance handles parent table)
        switch (artifactDto.getArtifactType()) {
            case "BUG_REPORT":
                createBugReportArtifact(task, artifactDto, displayOrder);
                break;
            case "CODE_CLONE":
                createCodeCloneArtifact(task, artifactDto, displayOrder);
                break;
            case "SOLID_VIOLATION":
                createSolidViolationArtifact(task, artifactDto, displayOrder);
                break;
            case "SNAPSHOT":
                createSnapshotArtifact(task, artifactDto, displayOrder);
                break;
        }
    }

    private void createBugReportArtifact(EvaluationTask task, ArtifactCreateDTO dto, int displayOrder) {
        BugReportArtifact artifact = new BugReportArtifact();
        // Set parent fields (from EvaluationArtifact)
        artifact.setArtifactType(TaskType.ArtifactType.BUG_REPORT);
        artifact.setEvaluationTask(task);
        artifact.setDisplayOrder(displayOrder);
        // Set child fields (specific to BugReportArtifact)
        artifact.setTitle(dto.getData().get("title").asText());
        artifact.setDescription(dto.getData().get("description").asText());
        if (dto.getData().has("severity")) artifact.setSeverity(dto.getData().get("severity").asText());
        if (dto.getData().has("priority")) artifact.setPriority(dto.getData().get("priority").asText());
        bugReportRepository.save(artifact);
    }

    private void createCodeCloneArtifact(EvaluationTask task, ArtifactCreateDTO dto, int displayOrder) {
        CodeCloneArtifact artifact = new CodeCloneArtifact();
        // Set parent fields (from EvaluationArtifact)
        artifact.setArtifactType(TaskType.ArtifactType.CODE_CLONE);
        artifact.setEvaluationTask(task);
        artifact.setDisplayOrder(displayOrder);
        // Set child fields (specific to CodeCloneArtifact)
        artifact.setCodeSnippet1(dto.getData().get("codeSnippet1").asText());
        artifact.setCodeSnippet2(dto.getData().get("codeSnippet2").asText());
        if (dto.getData().has("programmingLanguage")) artifact.setLanguage(dto.getData().get("programmingLanguage").asText());
        codeCloneRepository.save(artifact);
    }

    private void createSolidViolationArtifact(EvaluationTask task, ArtifactCreateDTO dto, int displayOrder) {
        SolidViolationArtifact artifact = new SolidViolationArtifact();
        // Set parent fields (from EvaluationArtifact)
        artifact.setArtifactType(TaskType.ArtifactType.SOLID_VIOLATION);
        artifact.setEvaluationTask(task);
        artifact.setDisplayOrder(displayOrder);
        // Set child fields (specific to SolidViolationArtifact)
        artifact.setCodeSnippet(dto.getData().get("codeSnippet").asText());
        if (dto.getData().has("programmingLanguage")) artifact.setLanguage(dto.getData().get("programmingLanguage").asText());
        if (dto.getData().has("violationType")) artifact.setCorrectViolationType(dto.getData().get("violationType").asText());
        solidViolationRepository.save(artifact);
    }

    private void createSnapshotArtifact(EvaluationTask task, ArtifactCreateDTO dto, int displayOrder) {
        SnapshotArtifact artifact = new SnapshotArtifact();
        // Set parent fields (from EvaluationArtifact)
        artifact.setArtifactType(TaskType.ArtifactType.SNAPSHOT);
        artifact.setEvaluationTask(task);
        artifact.setDisplayOrder(displayOrder);
        // Set child fields (specific to SnapshotArtifact)
        if (dto.getData().has("testName")) artifact.setTestName(dto.getData().get("testName").asText());
        if (dto.getData().has("componentName")) artifact.setComponentName(dto.getData().get("componentName").asText());
        snapshotRepository.save(artifact);
    }

    private void createAssignment(EvaluationTask task, Long participantId, Long assignedById, LocalDateTime dueDate) {
        User participant = userRepository.findById(participantId)
            .orElseThrow(() -> new IllegalArgumentException("Participant not found"));
        User assignedBy = userRepository.findById(assignedById)
            .orElseThrow(() -> new IllegalArgumentException("Assigner not found"));

        ParticipantTaskAssignment assignment = new ParticipantTaskAssignment();
        assignment.setEvaluationTask(task);
        assignment.setParticipant(participant);
        assignment.setAssignedBy(assignedBy);
        assignment.setStatus(ParticipantTaskAssignment.AssignmentStatus.PENDING);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setDueDate(dueDate);

        assignment = assignmentRepository.save(assignment);
        System.out.println("Created assignment with ID: " + assignment.getId() + " for participant: " + participant.getUsername() + ", status: " + assignment.getStatus());

        // Create notification for participant
        String notificationTitle = "New Evaluation Task Assigned";
        String notificationMessage = String.format(
            "You have been assigned a new evaluation task: '%s' by %s.%s",
            task.getTitle(),
            assignedBy.getFullName(),
            dueDate != null ? " Due: " + dueDate.toLocalDate() : ""
        );

        try {
            notificationService.createNotification(
                participant,
                assignedBy,
                com.artifactcomparator.model.Notification.NotificationType.EVALUATION_TASK_ASSIGNED,
                notificationTitle,
                notificationMessage,
                com.artifactcomparator.model.Notification.RelatedEntityType.EVALUATION_TASK,
                task.getId()
            );
            System.out.println("Created notification for participant: " + participant.getUsername());
        } catch (Exception e) {
            System.err.println("Failed to create notification: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Transactional(readOnly = true)
    public List<EvaluationTaskDTO> getAllTasks(Long createdById) {
        User creator = userRepository.findById(createdById)
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return taskRepository.findByCreatedBy(creator).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EvaluationTaskDTO getTaskById(Long id) {
        EvaluationTask task = taskRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        return convertToDTO(task);
    }

    @Transactional
    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<ParticipantAssignmentDTO> getTaskAssignments(Long taskId) {
        return assignmentRepository.findByEvaluationTaskId(taskId).stream()
            .map(this::convertAssignmentToDTO)
            .collect(Collectors.toList());
    }

    private EvaluationTaskDTO convertToDTO(EvaluationTask task) {
        return EvaluationTaskDTO.builder()
            .id(task.getId())
            .taskTypeId(task.getTaskType().getId())
            .title(task.getTitle())
            .description(task.getDescription())
            .instructions(task.getInstructions())
            .status(task.getStatus().name())
            .dueDate(task.getDueDate())
            .createdById(task.getCreatedBy().getId())
            .createdByName(task.getCreatedBy().getFullName())
            .createdAt(task.getCreatedAt())
            .updatedAt(task.getUpdatedAt())
            .build();
    }

    private ParticipantAssignmentDTO convertAssignmentToDTO(ParticipantTaskAssignment assignment) {
        return ParticipantAssignmentDTO.builder()
            .id(assignment.getId())
            .evaluationTaskId(assignment.getEvaluationTask().getId())
            .evaluationTaskTitle(assignment.getEvaluationTask().getTitle())
            .participantId(assignment.getParticipant().getId())
            .participantName(assignment.getParticipant().getFullName())
            .participantEmail(assignment.getParticipant().getEmail())
            .participantUsername(assignment.getParticipant().getUsername())
            .assignedById(assignment.getAssignedBy() != null ? assignment.getAssignedBy().getId() : null)
            .assignedByName(assignment.getAssignedBy() != null ? assignment.getAssignedBy().getFullName() : null)
            .status(assignment.getStatus().name())
            .assignedAt(assignment.getAssignedAt())
            .dueDate(assignment.getDueDate())
            .completedAt(assignment.getSubmittedAt())
            .completedCount(null)  // TODO: Calculate from responses when implemented
            .totalCount(null)  // TODO: Calculate from task artifacts when implemented
            .build();
    }
}
