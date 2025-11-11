package com.artifactcomparator.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudyUpdateDTO {
    
    @NotBlank(message = "Study title is required")
    @Size(min = 3, max = 255, message = "Study title must be between 3 and 255 characters")
    private String title;
    
    private String description;
    
    @NotBlank(message = "Study objective is required")
    private String objective;
    
    private LocalDate startDate;
    
    private LocalDate endDate;
    
    private String status;
    
    private String comparisonType;
    
    private List<String> evaluationCriteria;
    
    private Boolean blindedMode;
    
    private Integer maxParticipants;
}
