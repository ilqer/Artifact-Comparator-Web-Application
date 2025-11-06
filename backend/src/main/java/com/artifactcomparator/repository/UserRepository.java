package com.artifactcomparator.repository;

import com.artifactcomparator.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
<<<<<<< Updated upstream
=======
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
>>>>>>> Stashed changes
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByUsername(String username);
    
<<<<<<< Updated upstream
    Optional<User> findByEmail(String email);
    
=======
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.researcherRequests WHERE u.username = :username")
    Optional<User> findByUsernameWithRequests(@Param("username") String username);
    
    Optional<User> findByEmail(String email);
    
    @Query("SELECT u FROM User u LEFT JOIN FETCH u.researcherRequests WHERE u.id = :id")
    Optional<User> findByIdWithRequests(@Param("id") Long id);
    
>>>>>>> Stashed changes
    Boolean existsByUsername(String username);
    
    Boolean existsByEmail(String email);

<<<<<<< Updated upstream
    List<User> findByResearcherRequestedTrue();

    List<User> findByReactivationRequestedTrue();
=======
    List<User> findByReactivationRequestedTrue();
    
    @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.researcherRequests")
    List<User> findAllWithRequests();
>>>>>>> Stashed changes
}