package com.artifactcomparator.controller;

import com.artifactcomparator.dto.MessageResponse;
import com.artifactcomparator.dto.UserDTO;
<<<<<<< Updated upstream
import com.artifactcomparator.model.User;
=======
import com.artifactcomparator.model.ResearcherRequest;
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.ResearcherRequestRepository;
>>>>>>> Stashed changes
import com.artifactcomparator.security.JwtUtil;
import com.artifactcomparator.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
<<<<<<< Updated upstream
import com.artifactcomparator.dto.MessageResponse;
=======
>>>>>>> Stashed changes


@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private UserService userService;
    
    @Autowired
<<<<<<< Updated upstream
=======
    private ResearcherRequestRepository researcherRequestRepository;
    
    @Autowired
>>>>>>> Stashed changes
    private AuthenticationManager authenticationManager;
    
    @Autowired
    private UserDetailsService userDetailsService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        logger.info("Registration attempt for username: {}", request.getUsername());
        try {
            User user = new User();
            user.setUsername(request.getUsername());
            user.setEmail(request.getEmail());
            user.setPassword(request.getPassword());
            user.setFullName(request.getFullName());
<<<<<<< Updated upstream
            // Default to participant role; if RESEARCHER requested, set a pending flag
            user.setRole(User.Role.PARTICIPANT);
            if (request.getRole() == User.Role.RESEARCHER) {
                user.setResearcherRequested(true);
            } else if (request.getRole() == User.Role.REVIEWER) {
=======
            // Default to participant role; if RESEARCHER requested, create a request
            user.setRole(User.Role.PARTICIPANT);
            if (request.getRole() == User.Role.REVIEWER) {
>>>>>>> Stashed changes
                user.setRole(User.Role.REVIEWER);
            }
            
            User createdUser = userService.createUser(user);
<<<<<<< Updated upstream
            UserDTO userDTO = UserDTO.fromEntity(createdUser);
=======
            
            // If RESEARCHER role was requested, create a researcher request
            if (request.getRole() == User.Role.RESEARCHER) {
                ResearcherRequest researcherRequest = new ResearcherRequest();
                researcherRequest.setUser(createdUser);
                researcherRequest.setStatus(ResearcherRequest.Status.PENDING);
                researcherRequestRepository.save(researcherRequest);
            }
            
            // Fetch user again with requests to get updated DTO
            UserDTO userDTO = userService.getUserById(createdUser.getId());
>>>>>>> Stashed changes

            logger.info("User registered successfully: {}", request.getUsername());
            return ResponseEntity.status(HttpStatus.CREATED).body(userDTO);
        } catch (Exception e) {
            logger.error("Registration failed for {}: {}", request.getUsername(), e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }
    
    @PostMapping("/login")
public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
    logger.info("Login attempt for username: {}", request.getUsername());
    try {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String token = jwtUtil.generateToken(userDetails);
        UserDTO userDTO = userService.getUserByUsername(request.getUsername());

        logger.info("Login successful: {}", request.getUsername());
        // Return user data regardless of active status - frontend will handle it
        return ResponseEntity.ok(new AuthResponse(token, userDTO));
    } catch (Exception e) {
        logger.error("Login failed for {}: {}", request.getUsername(), e.getMessage());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ErrorResponse("Invalid username or password"));
    }
}
    // User requests reactivation (no auth needed since account is deactivated)
    @PostMapping("/request-reactivation")
    public ResponseEntity<?> requestReactivation(@Valid @RequestBody ReactivationRequest request) {
        logger.info("Reactivation request for username: {}", request.getUsername());
        try {
            // First validate the password
            if (!userService.validatePassword(request.getUsername(), request.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ErrorResponse("Invalid credentials"));
            }
            
            UserDTO updated = userService.requestReactivation(request.getUsername());
            logger.info("Reactivation requested successfully: {}", request.getUsername());
            return ResponseEntity.ok(new MessageResponse("Reactivation request sent to admin"));
        } catch (Exception e) {
            logger.error("Reactivation request failed for {}: {}", request.getUsername(), e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }
}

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
class AuthResponse {
    private String token;
    private UserDTO user;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
class ErrorResponse {
    private String message;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
class ReactivationRequest {
    @NotBlank(message = "Username is required")
    private String username;
    
    @NotBlank(message = "Password is required")
    private String password;
}