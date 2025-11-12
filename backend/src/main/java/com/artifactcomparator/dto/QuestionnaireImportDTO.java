package com.artifactcomparator.dto;

import com.artifactcomparator.model.Questionnaire;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuestionnaireImportDTO {
    
    @NotBlank(message = "Title is required")
    private String title;
    
    private String description;
    
    @NotNull(message = "Type is required")
    private Questionnaire.QuestionnaireType type;
    
    @NotEmpty(message = "Questions array cannot be empty")
    private List<QuestionImportDTO> questions;
}
