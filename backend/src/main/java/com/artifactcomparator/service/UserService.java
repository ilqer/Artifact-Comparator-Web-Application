package com.artifactcomparator.service;

import com.artifactcomparator.dto.UserDTO;
<<<<<<< Updated upstream
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
=======
import com.artifactcomparator.model.ResearcherRequest;
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.ResearcherRequestRepository;
import com.artifactcomparator.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
>>>>>>> Stashed changes
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

<<<<<<< Updated upstream
import java.util.List;
=======
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
>>>>>>> Stashed changes
import java.util.stream.Collectors;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
<<<<<<< Updated upstream
=======
    private ResearcherRequestRepository researcherRequestRepository;

    @Autowired
>>>>>>> Stashed changes
    private PasswordEncoder passwordEncoder;

    public User createUser(User user) {
        if (userRepository.existsByUsername(user.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    public List<UserDTO> getAllUsers() {
<<<<<<< Updated upstream
        return userRepository.findAll().stream()
=======
        return userRepository.findAllWithRequests().stream()
>>>>>>> Stashed changes
                .map(UserDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public UserDTO getUserById(Long id) {
<<<<<<< Updated upstream
        User user = userRepository.findById(id)
=======
        User user = userRepository.findByIdWithRequests(id)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));
        return UserDTO.fromEntity(user);
    }

    public UserDTO getUserByUsername(String username) {
<<<<<<< Updated upstream
        User user = userRepository.findByUsername(username)
=======
        User user = userRepository.findByUsernameWithRequests(username)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));
        return UserDTO.fromEntity(user);
    }

<<<<<<< Updated upstream
    public List<UserDTO> getPendingResearcherRequests() {
        return userRepository.findByResearcherRequestedTrue().stream()
                .map(UserDTO::fromEntity)
=======
    @Transactional
    public ResearcherRequest requestResearcherRole(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Check if there's already a pending request
        Optional<ResearcherRequest> pendingRequest = researcherRequestRepository
                .findByUserIdAndStatus(userId, ResearcherRequest.Status.PENDING);
        if (pendingRequest.isPresent()) {
            throw new RuntimeException("A pending researcher request already exists for this user");
        }
        
        ResearcherRequest request = new ResearcherRequest();
        request.setUser(user);
        request.setStatus(ResearcherRequest.Status.PENDING);
        request.setRequestedAt(LocalDateTime.now());
        
        return researcherRequestRepository.save(request);
    }

    public List<UserDTO> getPendingResearcherRequests() {
        List<ResearcherRequest> pendingRequests = researcherRequestRepository
                .findByStatus(ResearcherRequest.Status.PENDING);
        // Fetch users with their requests to avoid lazy loading issues
        return pendingRequests.stream()
                .map(ResearcherRequest::getUser)
                .map(user -> {
                    // Ensure requests are loaded
                    User userWithRequests = userRepository.findByIdWithRequests(user.getId())
                            .orElse(user);
                    return UserDTO.fromEntity(userWithRequests);
                })
>>>>>>> Stashed changes
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDTO approveResearcherRequest(Long userId) {
<<<<<<< Updated upstream
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!Boolean.TRUE.equals(user.getResearcherRequested())) {
            throw new RuntimeException("No pending researcher request for this user");
        }
        user.setRole(User.Role.RESEARCHER);
        user.setResearcherRequested(false);
        user.setResearcherRejected(false);
        User saved = userRepository.save(user);
        return UserDTO.fromEntity(saved);
=======
        User user = userRepository.findByIdWithRequests(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        ResearcherRequest request = researcherRequestRepository
                .findByUserIdAndStatus(userId, ResearcherRequest.Status.PENDING)
                .orElseThrow(() -> new RuntimeException("No pending researcher request for this user"));
        
        // Get current admin user for reviewedBy
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String adminUsername = authentication.getName();
        User admin = userRepository.findByUsername(adminUsername)
                .orElse(null);
        
        request.setStatus(ResearcherRequest.Status.APPROVED);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(admin);
        researcherRequestRepository.save(request);
        
        user.setRole(User.Role.RESEARCHER);
        User saved = userRepository.save(user);
        // Fetch again with requests to return updated DTO
        User updatedUser = userRepository.findByIdWithRequests(saved.getId())
                .orElse(saved);
        return UserDTO.fromEntity(updatedUser);
>>>>>>> Stashed changes
    }

    @Transactional
    public UserDTO rejectResearcherRequest(Long userId) {
<<<<<<< Updated upstream
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (!Boolean.TRUE.equals(user.getResearcherRequested())) {
            throw new RuntimeException("No pending researcher request for this user");
        }
        // Keep role as is (likely PARTICIPANT), clear request and mark rejected
        user.setResearcherRequested(false);
        user.setResearcherRejected(true);
        User saved = userRepository.save(user);
        return UserDTO.fromEntity(saved);
=======
        User user = userRepository.findByIdWithRequests(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        ResearcherRequest request = researcherRequestRepository
                .findByUserIdAndStatus(userId, ResearcherRequest.Status.PENDING)
                .orElseThrow(() -> new RuntimeException("No pending researcher request for this user"));
        
        // Get current admin user for reviewedBy
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String adminUsername = authentication.getName();
        User admin = userRepository.findByUsername(adminUsername)
                .orElse(null);
        
        request.setStatus(ResearcherRequest.Status.REJECTED);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(admin);
        researcherRequestRepository.save(request);
        
        // Keep role as is (likely PARTICIPANT)
        User saved = userRepository.save(user);
        // Fetch again with requests to return updated DTO
        User updatedUser = userRepository.findByIdWithRequests(saved.getId())
                .orElse(saved);
        return UserDTO.fromEntity(updatedUser);
>>>>>>> Stashed changes
    }

    @Transactional
    public UserDTO updateUser(Long id,String email, String fullName, String currentPassword, String newPassword) {
<<<<<<< Updated upstream
        User user = userRepository.findById(id)
=======
        User user = userRepository.findByIdWithRequests(id)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (email != null && !email.equals(user.getEmail())) {
            if (userRepository.existsByEmail(email)) {
                throw new RuntimeException("Email already exists");
            }
            user.setEmail(email);
        }

        if (fullName != null && !fullName.isEmpty()) {
            user.setFullName(fullName);
        }

        if (newPassword != null && !newPassword.isEmpty()) {
            if (currentPassword == null || !passwordEncoder.matches(currentPassword, user.getPassword())) {
                throw new RuntimeException("Current password is incorrect");
            }
            user.setPassword(passwordEncoder.encode(newPassword));
        }

        User updatedUser = userRepository.save(user);
<<<<<<< Updated upstream
        return UserDTO.fromEntity(updatedUser);
=======
        // Fetch again with requests to return updated DTO
        User userWithRequests = userRepository.findByIdWithRequests(updatedUser.getId())
                .orElse(updatedUser);
        return UserDTO.fromEntity(userWithRequests);
>>>>>>> Stashed changes
    }

    @Transactional
    public UserDTO adminUpdateUser(Long id, String username, String email, String fullName, User.Role role, String newPassword) {
<<<<<<< Updated upstream
        User user = userRepository.findById(id)
=======
        User user = userRepository.findByIdWithRequests(id)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (username != null && !username.equals(user.getUsername())) {
            if (userRepository.existsByUsername(username)) {
                throw new RuntimeException("Username already exists");
            }
            user.setUsername(username);
        }

        if (email != null && !email.equals(user.getEmail())) {
            if (userRepository.existsByEmail(email)) {
                throw new RuntimeException("Email already exists");
            }
            user.setEmail(email);
        }

        if (fullName != null && !fullName.isEmpty()) {
            user.setFullName(fullName);
        }

        if (role != null) {
            user.setRole(role);
        }

        if (newPassword != null && !newPassword.isEmpty()) {
            user.setPassword(passwordEncoder.encode(newPassword));
        }

        User updatedUser = userRepository.save(user);
<<<<<<< Updated upstream
        return UserDTO.fromEntity(updatedUser);
=======
        // Fetch again with requests to return updated DTO
        User userWithRequests = userRepository.findByIdWithRequests(updatedUser.getId())
                .orElse(updatedUser);
        return UserDTO.fromEntity(userWithRequests);
>>>>>>> Stashed changes
    }


    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found");
        }
        userRepository.deleteById(id);
    }

    public boolean validatePassword(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return passwordEncoder.matches(password, user.getPassword());
    }

    // User self-deactivation
    @Transactional
    public UserDTO deactivateAccount(Long userId) {
<<<<<<< Updated upstream
        User user = userRepository.findById(userId)
=======
        User user = userRepository.findByIdWithRequests(userId)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!user.getActive()) {
            throw new RuntimeException("Account is already deactivated");
        }
        
        user.setActive(false);
        user.setReactivationRequested(false);
        user.setReactivationRejected(false);
        User saved = userRepository.save(user);
<<<<<<< Updated upstream
        return UserDTO.fromEntity(saved);
=======
        // Fetch again with requests to return updated DTO
        User userWithRequests = userRepository.findByIdWithRequests(saved.getId())
                .orElse(saved);
        return UserDTO.fromEntity(userWithRequests);
>>>>>>> Stashed changes
    }

    // User requests reactivation
    @Transactional
    public UserDTO requestReactivation(String username) {
<<<<<<< Updated upstream
        User user = userRepository.findByUsername(username)
=======
        User user = userRepository.findByUsernameWithRequests(username)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (user.getActive()) {
            throw new RuntimeException("Account is already active");
        }
        
        if (Boolean.TRUE.equals(user.getReactivationRequested())) {
            throw new RuntimeException("Reactivation request already pending");
        }
        
        user.setReactivationRequested(true);
        user.setReactivationRejected(false);
        User saved = userRepository.save(user);
<<<<<<< Updated upstream
        return UserDTO.fromEntity(saved);
=======
        // Fetch again with requests to return updated DTO
        User userWithRequests = userRepository.findByIdWithRequests(saved.getId())
                .orElse(saved);
        return UserDTO.fromEntity(userWithRequests);
>>>>>>> Stashed changes
    }

    // Admin gets pending reactivation requests
    public List<UserDTO> getPendingReactivationRequests() {
        return userRepository.findByReactivationRequestedTrue().stream()
<<<<<<< Updated upstream
                .map(UserDTO::fromEntity)
=======
                .map(user -> {
                    // Fetch with requests to avoid lazy loading issues
                    User userWithRequests = userRepository.findByIdWithRequests(user.getId())
                            .orElse(user);
                    return UserDTO.fromEntity(userWithRequests);
                })
>>>>>>> Stashed changes
                .collect(Collectors.toList());
    }

    // Admin approves reactivation
    @Transactional
    public UserDTO approveReactivation(Long userId) {
<<<<<<< Updated upstream
        User user = userRepository.findById(userId)
=======
        User user = userRepository.findByIdWithRequests(userId)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!Boolean.TRUE.equals(user.getReactivationRequested())) {
            throw new RuntimeException("No pending reactivation request for this user");
        }
        
        user.setActive(true);
        user.setReactivationRequested(false);
        user.setReactivationRejected(false);
        User saved = userRepository.save(user);
<<<<<<< Updated upstream
        return UserDTO.fromEntity(saved);
=======
        // Fetch again with requests to return updated DTO
        User userWithRequests = userRepository.findByIdWithRequests(saved.getId())
                .orElse(saved);
        return UserDTO.fromEntity(userWithRequests);
>>>>>>> Stashed changes
    }

    // Admin rejects reactivation
    @Transactional
    public UserDTO rejectReactivation(Long userId) {
<<<<<<< Updated upstream
        User user = userRepository.findById(userId)
=======
        User user = userRepository.findByIdWithRequests(userId)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!Boolean.TRUE.equals(user.getReactivationRequested())) {
            throw new RuntimeException("No pending reactivation request for this user");
        }
        
        user.setReactivationRequested(false);
        user.setReactivationRejected(true);
        User saved = userRepository.save(user);
<<<<<<< Updated upstream
        return UserDTO.fromEntity(saved);
=======
        // Fetch again with requests to return updated DTO
        User userWithRequests = userRepository.findByIdWithRequests(saved.getId())
                .orElse(saved);
        return UserDTO.fromEntity(userWithRequests);
>>>>>>> Stashed changes
    }

    // Admin activates/deactivates user directly
    @Transactional
    public UserDTO adminToggleUserStatus(Long userId, boolean active) {
<<<<<<< Updated upstream
        User user = userRepository.findById(userId)
=======
        User user = userRepository.findByIdWithRequests(userId)
>>>>>>> Stashed changes
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setActive(active);
        if (active) {
            // Clear any pending requests when admin activates
            user.setReactivationRequested(false);
            user.setReactivationRejected(false);
        }
        User saved = userRepository.save(user);
<<<<<<< Updated upstream
        return UserDTO.fromEntity(saved);
=======
        // Fetch again with requests to return updated DTO
        User userWithRequests = userRepository.findByIdWithRequests(saved.getId())
                .orElse(saved);
        return UserDTO.fromEntity(userWithRequests);
>>>>>>> Stashed changes
    }
}