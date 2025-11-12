package com.artifactcomparator.dto;

import com.artifactcomparator.model.Questionnaire;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuestionnaireCreateDTO {
    
    @NotBlank(message = "Questionnaire title is required")
    @Size(min = 3, max = 255, message = "Title must be between 3 and 255 characters")
    private String title;
    
    private String description;
    
    @NotNull(message = "Questionnaire type is required")
    private Questionnaire.QuestionnaireType type;
    
    @NotEmpty(message = "At least one question is required")
    @Valid
    private List<QuestionCreateDTO> questions;
}
