package com.artifactcomparator.service;

import com.artifactcomparator.dto.ArtifactResponseDTO;
import com.artifactcomparator.model.Artifact;
import com.artifactcomparator.model.Study;
import com.artifactcomparator.model.User;
import com.artifactcomparator.repository.ArtifactRepository;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ArtifactService {

    private final ArtifactRepository artifactRepository;

    @Value("${app.artifacts.storage-dir}")
    private String storageDir;

    @Value("${app.artifacts.allowed-types}")
    private String allowedTypesCsv;

    @Value("${app.artifacts.max-size}")
    private long maxSize;

    private Set<String> allowed() {
        return Arrays.stream(allowedTypesCsv.split(","))
                .map(String::trim).filter(s -> !s.isBlank())
                .collect(Collectors.toSet());
    }

    @Transactional
    public List<ArtifactResponseDTO> upload(User user, List<MultipartFile> files, Study studyOpt) {
        ensureStorage();
        var allowed = allowed();

        List<ArtifactResponseDTO> saved = new ArrayList<>();
        for (MultipartFile mf : files) {
            if (mf.isEmpty()) throw new IllegalArgumentException("Empty file: " + mf.getOriginalFilename());
            if (mf.getSize() > maxSize) throw new IllegalArgumentException(mf.getOriginalFilename() + " exceeds max size");
            String ct = Optional.ofNullable(mf.getContentType()).orElse("application/octet-stream");
            if (!allowed.contains(ct)) throw new IllegalArgumentException(mf.getOriginalFilename() + " has unsupported content type: " + ct);

            String storedName = UUID.randomUUID() + "-" + sanitize(mf.getOriginalFilename());
            Path target = Path.of(storageDir).resolve(storedName);

            // compute hash while saving
            String sha256;
            try (InputStream in = mf.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            } catch (IOException e) {
                throw new RuntimeException("Failed saving " + mf.getOriginalFilename(), e);
            }
            try {
                sha256 = sha256Hex(target);
            } catch (Exception e) {
                throw new RuntimeException("Failed hashing " + mf.getOriginalFilename(), e);
            }

            // metadata
            Integer width = null, height = null, pages = null;
            try {
                if (ct.startsWith("image/")) {
                    BufferedImage img = ImageIO.read(target.toFile());
                    if (img != null) { width = img.getWidth(); height = img.getHeight(); }
                } else if (ct.equals("application/pdf")) {
                    try (PDDocument doc = PDDocument.load(target.toFile())) {
                        pages = doc.getNumberOfPages();
                    }
                }
            } catch (Exception ignored) {}

            Artifact a = Artifact.builder()
                    .originalFilename(mf.getOriginalFilename())
                    .storedFilename(storedName)
                    .contentType(ct)
                    .sizeBytes(mf.getSize())
                    .sha256(sha256)
                    .width(width)
                    .height(height)
                    .pageCount(pages)
                    .uploadedBy(user)
                    .study(studyOpt)
                    .build();

            Artifact savedEnt = artifactRepository.save(a);
            saved.add(toDto(savedEnt));
        }
        return saved;
    }

    public List<ArtifactResponseDTO> listMine(User user) {
        return artifactRepository.findByUploadedByOrderByCreatedAtDesc(user)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    private void ensureStorage() {
        try {
            Files.createDirectories(Path.of(storageDir));
        } catch (IOException e) {
            throw new RuntimeException("Cannot create storage dir: " + storageDir, e);
        }
    }

    private static String sanitize(String name) {
        return name.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private static String sha256Hex(Path path) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        try (InputStream is = Files.newInputStream(path)) {
            byte[] buf = new byte[8192];
            int r;
            while ((r = is.read(buf)) > 0) md.update(buf, 0, r);
        }
        StringBuilder sb = new StringBuilder();
        for (byte b : md.digest()) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    private ArtifactResponseDTO toDto(Artifact a) {
        return ArtifactResponseDTO.builder()
                .id(a.getId())
                .originalFilename(a.getOriginalFilename())
                .contentType(a.getContentType())
                .sizeBytes(a.getSizeBytes())
                .sha256(a.getSha256())
                .width(a.getWidth())
                .height(a.getHeight())
                .pageCount(a.getPageCount())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
