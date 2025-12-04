package com.artifactcomparator.dto.evaluation;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionRequestDTO {

    private Integer timeSpentSeconds;
    private String snapshotDecision;
    private String snapshotExplanation;
    private String snapshotConfidence;
}
