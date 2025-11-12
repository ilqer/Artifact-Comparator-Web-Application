package com.artifactcomparator.controller;

import com.artifactcomparator.dto.ArtifactResponseDTO;
import com.artifactcomparator.dto.AssignArtifactsRequest;
import com.artifactcomparator.dto.StudyResponseDTO;
import com.artifactcomparator.model.Artifact;
import com.artifactcomparator.model.Study;
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.StudyRepository;
import com.artifactcomparator.security.CustomUserDetailsService;
import com.artifactcomparator.service.ArtifactService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/artifacts")
@RequiredArgsConstructor
public class ArtifactController {

    private final ArtifactService artifactService;
    private final StudyRepository studyRepository;

    // UC2-1: select multiple files and upload; UC2-2: verify & extract metadata
    @PostMapping
    public ResponseEntity<List<ArtifactResponseDTO>> upload(
            @RequestParam("files") List<MultipartFile> files,
            @RequestParam(value = "studyId", required = false) Long studyId,
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        if (files == null || files.isEmpty())
            throw new IllegalArgumentException("No files received");

        Study study = null;
        if (studyId != null) {
            study = studyRepository.findById(studyId)
                    .orElseThrow(() -> new IllegalArgumentException("Study not found"));
        }

        User user = principal.getUser();
        var saved = artifactService.upload(user, files, study);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/mine")
    public ResponseEntity<List<ArtifactResponseDTO>> mine(
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        User user = principal.getUser();
        return ResponseEntity.ok(artifactService.listMine(user));
    }

    // UC2-7: Get artifact details by ID (with authorization check)
    @GetMapping("/{id}")
    public ResponseEntity<ArtifactResponseDTO> getById(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        User user = principal.getUser();
        ArtifactResponseDTO artifact = artifactService.getArtifactById(id, user);
        return ResponseEntity.ok(artifact);
    }

    // UC2-3: Download artifact
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        User user = principal.getUser();

        // Get artifact and file resource
        var result = artifactService.download(id, user);
        Artifact artifact = result.getArtifact();
        Resource resource = result.getResource();

        // Encode filename properly for safe download
        String encodedFilename = URLEncoder.encode(
                artifact.getOriginalFilename(), StandardCharsets.UTF_8
        ).replaceAll("\\+", "%20");

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(artifact.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename*=UTF-8''" + encodedFilename)
                .header(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS, "Content-Disposition")
                .body(resource);
    }

    // UC2-7: Delete artifact (only owner can delete)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        User user = principal.getUser();
        artifactService.deleteById(id, user); // now matches ArtifactService signature
        return ResponseEntity.noContent().build();
    }

    // UC2-6: Assign artifacts to a study
    @PostMapping("/{id}/assign-to-study/{studyId}")
    public ResponseEntity<Void> assignToStudy(
            @PathVariable UUID id,
            @PathVariable Long studyId,
            @RequestParam(required = false) String displayLabel,
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        User user = principal.getUser();
        artifactService.assignToStudy(id, studyId, user, displayLabel);
        return ResponseEntity.ok().build();
    }

    // UC2-6: Unassign artifact from a study
    @DeleteMapping("/{id}/unassign-from-study/{studyId}")
    public ResponseEntity<Void> unassignFromStudy(
            @PathVariable UUID id,
            @PathVariable Long studyId,
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        User user = principal.getUser();
        artifactService.unassignFromStudy(id, studyId, user);
        return ResponseEntity.noContent().build();
    }

    // UC2-6: Get studies where this artifact is assigned
    @GetMapping("/{id}/studies")
    public ResponseEntity<List<StudyResponseDTO>> getArtifactStudies(
            @PathVariable UUID id,
            @AuthenticationPrincipal CustomUserDetailsService.CustomUserPrincipal principal
    ) {
        User user = principal.getUser();
        List<StudyResponseDTO> studies = artifactService.getArtifactStudies(id, user);
        return ResponseEntity.ok(studies);
    }
}
