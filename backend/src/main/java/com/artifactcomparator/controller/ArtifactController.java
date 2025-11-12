package com.artifactcomparator.controller;

import com.artifactcomparator.dto.ArtifactResponseDTO;
import com.artifactcomparator.model.Study;
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.StudyRepository;
import com.artifactcomparator.security.CustomUserDetailsService;
import com.artifactcomparator.service.ArtifactService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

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

        User user = principal.getUser(); // ✅ now your actual User entity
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
}
