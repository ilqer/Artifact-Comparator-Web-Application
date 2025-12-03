package com.artifactcomparator.controller.evaluation;

import com.artifactcomparator.dto.evaluation.*;
import com.artifactcomparator.service.evaluation.EvaluationTaskService;
import com.artifactcomparator.service.evaluation.TaskTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/researcher/evaluations")
@RequiredArgsConstructor
public class ResearcherEvaluationController {

    private final TaskTypeService taskTypeService;
    private final EvaluationTaskService evaluationTaskService;

    // Task Type Management
    @PostMapping("/task-types")
    public ResponseEntity<TaskTypeDTO> createTaskType(
            @RequestBody TaskTypeCreateDTO dto,
            Authentication authentication) {

        Long researcherId = getCurrentUserId(authentication);
        TaskTypeDTO taskType = taskTypeService.createTaskType(dto, researcherId);
        return ResponseEntity.ok(taskType);
    }

    @GetMapping("/task-types")
    public ResponseEntity<List<TaskTypeDTO>> getAllTaskTypes() {
        List<TaskTypeDTO> taskTypes = taskTypeService.getAllTaskTypes();
        return ResponseEntity.ok(taskTypes);
    }

    @GetMapping("/task-types/{id}")
    public ResponseEntity<TaskTypeDTO> getTaskType(@PathVariable Long id) {
        TaskTypeDTO taskType = taskTypeService.getTaskTypeById(id);
        return ResponseEntity.ok(taskType);
    }

    @DeleteMapping("/task-types/{id}")
    public ResponseEntity<Void> deleteTaskType(@PathVariable Long id) {
        taskTypeService.deleteTaskType(id);
        return ResponseEntity.noContent().build();
    }

    // Evaluation Task Management
    @PostMapping("/tasks")
    public ResponseEntity<EvaluationTaskDTO> createTask(
            @RequestBody EvaluationTaskCreateDTO dto,
            Authentication authentication) {

        Long researcherId = getCurrentUserId(authentication);
        EvaluationTaskDTO task = evaluationTaskService.createTask(dto, researcherId);
        return ResponseEntity.ok(task);
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<EvaluationTaskDTO>> getMyTasks(Authentication authentication) {
        Long researcherId = getCurrentUserId(authentication);
        List<EvaluationTaskDTO> tasks = evaluationTaskService.getAllTasks(researcherId);
        return ResponseEntity.ok(tasks);
    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<EvaluationTaskDTO> getTask(@PathVariable Long id) {
        EvaluationTaskDTO task = evaluationTaskService.getTaskById(id);
        return ResponseEntity.ok(task);
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        evaluationTaskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/tasks/{id}/participants")
    public ResponseEntity<List<ParticipantAssignmentDTO>> getTaskParticipants(@PathVariable Long id) {
        List<ParticipantAssignmentDTO> participants = evaluationTaskService.getTaskAssignments(id);
        return ResponseEntity.ok(participants);
    }

    // Helper method
    private Long getCurrentUserId(Authentication authentication) {
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new IllegalStateException("User not authenticated");
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof com.artifactcomparator.security.CustomUserDetailsService.CustomUserPrincipal) {
            return ((com.artifactcomparator.security.CustomUserDetailsService.CustomUserPrincipal) principal).getUser().getId();
        }
        throw new IllegalStateException("Invalid principal type");
    }
}
