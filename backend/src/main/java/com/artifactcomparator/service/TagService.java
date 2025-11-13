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
        return tagRepository.findByCreatedByOrderByNameAsc(user)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TagDTO> searchTags(String searchTerm, User user) {
        if (searchTerm == null || searchTerm.trim().isEmpty()) {
            return getAllTags(user);
        }
        return tagRepository.searchByName(searchTerm.trim(), user)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TagDTO createTag(CreateTagRequest request, User user) {
        // Validate tag name
        String tagName = request.getName().trim();
        if (tagName.isEmpty()) {
            throw new IllegalArgumentException("Tag name cannot be empty");
        }
        
        // Check if tag already exists for this user
        if (tagRepository.existsByNameAndCreatedBy(tagName, user)) {
            throw new IllegalArgumentException("Tag with name '" + tagName + "' already exists");
        }

        // Validate color format if provided
        if (request.getColor() != null && !request.getColor().matches("^#[0-9A-Fa-f]{6}$")) {
            throw new IllegalArgumentException("Invalid color format. Use hex format like #FF5733");
        }

        Tag tag = Tag.builder()
                .name(tagName)
                .color(request.getColor())
                .description(request.getDescription())
                .createdBy(user)
                .build();

        Tag saved = tagRepository.save(tag);
        return toDTO(saved);
    }

    @Transactional
    public TagDTO updateTag(Long tagId, UpdateTagRequest request, User user) {
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found"));

        // Security check: only owner can update
        if (!tag.getCreatedBy().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Access denied: You can only update your own tags");
        }

        // Update name if provided and different
        if (request.getName() != null) {
            String newName = request.getName().trim();
            if (!newName.equals(tag.getName())) {
                // Check if new name already exists for this user
                if (tagRepository.existsByNameAndCreatedBy(newName, user)) {
                    throw new IllegalArgumentException("Tag with name '" + newName + "' already exists");
                }
                tag.setName(newName);
            }
        }

        // Update color if provided
        if (request.getColor() != null) {
            if (!request.getColor().matches("^#[0-9A-Fa-f]{6}$")) {
                throw new IllegalArgumentException("Invalid color format. Use hex format like #FF5733");
            }
            tag.setColor(request.getColor());
        }

        // Update description
        if (request.getDescription() != null) {
            tag.setDescription(request.getDescription());
        }

        Tag updated = tagRepository.save(tag);
        return toDTO(updated);
    }

    @Transactional
    public void deleteTag(Long tagId, User user) {
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new IllegalArgumentException("Tag not found"));

        // Security check: only owner can delete
        if (!tag.getCreatedBy().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Access denied: You can only delete your own tags");
        }

        tagRepository.delete(tag);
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