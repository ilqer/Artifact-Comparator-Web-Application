package com.artifactcomparator.dto.evaluation;

import com.fasterxml.jackson.databind.JsonNode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionDTO {

    private Long id;
    private Long assignmentId;
    private LocalDateTime submittedAt;
    private Integer timeSpentSeconds;
    private Boolean isLocked;
    private JsonNode submissionData;
    private JsonNode validationErrors;
    private String snapshotDecision;
    private String snapshotExplanation;
    private String snapshotConfidence;
}
