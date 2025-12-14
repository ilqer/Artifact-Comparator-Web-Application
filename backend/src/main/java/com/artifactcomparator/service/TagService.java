package com.artifactcomparator.service;

import com.artifactcomparator.dto.CreateTagRequest;
import com.artifactcomparator.dto.TagDTO;
import com.artifactcomparator.dto.UpdateTagRequest;
import com.artifactcomparator.model.Tag;
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.TagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TagService {
    
    private final TagRepository tagRepository;

    @Transactional(readOnly = true)
    public List<TagDTO> getAllTags(User user) {
        Tag ai = tagRepository.findByNameAndCreatedBy("ai-created", user)
                .orElseThrow(() -> new IllegalStateException("Default tag missing: ai-created"));
        Tag uc = tagRepository.findByNameAndCreatedBy("user-created", user)
                .orElseThrow(() -> new IllegalStateException("Default tag missing: user-created"));

        return List.of(ai, uc).stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<TagDTO> searchTags(String searchTerm, User user) {
        return getAllTags(user);
    }

    @Transactional
    public TagDTO createTag(CreateTagRequest request, User user) {
        throw new IllegalStateException("Custom tag creation is disabled. Only 'ai-created' and 'user-created' are available.");
    }

    @Transactional
    public TagDTO updateTag(Long tagId, UpdateTagRequest request, User user) {
        throw new IllegalStateException("Tag update is disabled.");
    }

    @Transactional
    public void deleteTag(Long tagId, User user) {
        throw new IllegalStateException("Tag deletion is disabled.");
    }

    @Transactional(readOnly = true)
    public TagDTO getTagById(Long tagId, User user) {
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found"));

        // Security check: only owner can view
        if (!tag.getCreatedBy().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Access denied");
        }

        return toDTO(tag);
    }

    private TagDTO toDTO(Tag tag) {
        return TagDTO.builder()
                .id(tag.getId())
                .name(tag.getName())
                .color(tag.getColor())
                .description(tag.getDescription())
                .createdById(tag.getCreatedBy().getId())
                .createdByName(tag.getCreatedBy().getFullName())
                .createdAt(tag.getCreatedAt())
                .updatedAt(tag.getUpdatedAt())
                .artifactCount(tag.getArtifacts() != null ? tag.getArtifacts().size() : 0)
                .build();
    }
}