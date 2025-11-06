package com.artifactcomparator.dto;

<<<<<<< Updated upstream
=======
import com.artifactcomparator.model.ResearcherRequest;
>>>>>>> Stashed changes
import com.artifactcomparator.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
<<<<<<< Updated upstream
=======
import java.util.Comparator;
>>>>>>> Stashed changes

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Long id;
    
    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 30)
    private String username;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    
    @NotBlank(message = "Full name is required")
    private String fullName;
    
    private User.Role role;
    private Boolean active;
<<<<<<< Updated upstream
    private Boolean researcherRequested;
    private Boolean researcherRejected;
=======
    private Boolean researcherRequested; // Computed from latest request status
    private Boolean researcherRejected; // Computed from latest request status
>>>>>>> Stashed changes
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean reactivationRequested;
    private Boolean reactivationRejected;
    
    public static UserDTO fromEntity(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setRole(user.getRole());
        dto.setActive(user.getActive());
<<<<<<< Updated upstream
        dto.setResearcherRequested(user.getResearcherRequested());
        dto.setResearcherRejected(user.getResearcherRejected());
=======
>>>>>>> Stashed changes
        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());
        dto.setReactivationRequested(user.getReactivationRequested());
        dto.setReactivationRejected(user.getReactivationRejected());
<<<<<<< Updated upstream
=======
        
        // Get the latest researcher request status
        if (user.getResearcherRequests() != null && !user.getResearcherRequests().isEmpty()) {
            ResearcherRequest latestRequest = user.getResearcherRequests().stream()
                    .max(Comparator.comparing(ResearcherRequest::getRequestedAt))
                    .orElse(null);
            
            if (latestRequest != null) {
                dto.setResearcherRequested(latestRequest.getStatus() == ResearcherRequest.Status.PENDING);
                dto.setResearcherRejected(latestRequest.getStatus() == ResearcherRequest.Status.REJECTED);
            } else {
                dto.setResearcherRequested(false);
                dto.setResearcherRejected(false);
            }
        } else {
            dto.setResearcherRequested(false);
            dto.setResearcherRejected(false);
        }
        
>>>>>>> Stashed changes
        return dto;
    }
}

<<<<<<< Updated upstream
@Data
@NoArgsConstructor
@AllArgsConstructor
class RegisterRequest {
    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 30, message = "Username must be between 3 and 30 characters")
    private String username;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;
    
    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 30, message = "Password must be between 6 and 30 characters")
    private String password;
    
    @NotBlank(message = "Full name is required")
    private String fullName;
    
    private User.Role role;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
class LoginRequest {
    @NotBlank(message = "Username is required")
    private String username;
    
    @NotBlank(message = "Password is required")
    private String password;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
class UpdateUserRequest {
    private String email;
    private String fullName;
    private String currentPassword;
    private String newPassword;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
class AuthResponse {
    private String token;
    private UserDTO user;
}
=======
>>>>>>> Stashed changes
