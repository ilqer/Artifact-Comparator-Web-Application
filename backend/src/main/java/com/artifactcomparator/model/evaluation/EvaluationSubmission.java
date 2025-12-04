package com.artifactcomparator.model.evaluation;

import com.fasterxml.jackson.databind.JsonNode;
import io.hypersistence.utils.hibernate.type.json.JsonType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Type;

import java.time.LocalDateTime;

@Entity
@Table(name = "evaluation_submissions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EvaluationSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id", unique = true)
    private ParticipantTaskAssignment assignment;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "time_spent_seconds")
    private Integer timeSpentSeconds;

    @Column(name = "is_locked")
    private Boolean isLocked = true;

    @Type(JsonType.class)
    @Column(name = "submission_data", columnDefinition = "jsonb")
    private JsonNode submissionData;

    @Type(JsonType.class)
    @Column(name = "validation_errors", columnDefinition = "jsonb")
    private JsonNode validationErrors;

    @Column(name = "snapshot_decision")
    private String snapshotDecision;

    @Column(name = "snapshot_explanation", columnDefinition = "TEXT")
    private String snapshotExplanation;

    @Column(name = "snapshot_confidence")
    private String snapshotConfidence;

    @PrePersist
    protected void onCreate() {
        submittedAt = LocalDateTime.now();
    }
}
