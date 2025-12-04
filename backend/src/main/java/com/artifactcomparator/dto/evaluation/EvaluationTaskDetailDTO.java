package com.artifactcomparator.dto.evaluation;

import com.artifactcomparator.dto.evaluation.artifact.ArtifactDTO;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationTaskDetailDTO {

    private AssignmentDTO assignment;
    private EvaluationTaskDTO task;
    private TaskTypeDTO taskType;
    private List<ArtifactDTO> artifacts;
    private List<CriteriaItemDTO> criteria;
    private DraftDataDTO draft;
}
