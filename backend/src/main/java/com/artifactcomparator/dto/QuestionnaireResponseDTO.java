package com.artifactcomparator.dto;

import com.artifactcomparator.model.Questionnaire;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuestionnaireResponseDTO {
    
    private Long id;
    private String title;
    private String description;
    private Questionnaire.QuestionnaireType type;
    private Integer version;
    private Boolean isActive;
    private Long researcherId;
    private String researcherName;
    private Integer questionCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<QuestionResponseDTO> questions;
}
