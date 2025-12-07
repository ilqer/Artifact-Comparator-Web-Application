package com.artifactcomparator.dto.evaluation;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationTaskDTO {

    private Long id;
    private Long taskTypeId;
    private Long studyId;
    private String title;
    private String description;
    private String instructions;
    private String status;
    private LocalDateTime dueDate;
    private Long createdById;
    private String createdByName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String cloneOriginalCodeContent;
    private String cloneCloneCodeContent;
    private String bugReportJson;
    private String solidJson;
}
