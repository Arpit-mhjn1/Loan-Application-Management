package controller;

import dao.LoanApplicationDAO;
import model.LoanApplication;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/loans")
@CrossOrigin(origins = "${app.cors.allowed-origins:*}")
public class LoanController {

    private static final long MAX_DOCUMENT_BYTES = 2L * 1024L * 1024L;

    @Autowired
    private LoanApplicationDAO loanDAO;

    private Path getUploadDir() throws IOException {
        String configuredDir = System.getenv("UPLOAD_DIR");
        String dir = (configuredDir != null && !configuredDir.isBlank()) ? configuredDir.trim() : "uploads";
        Path uploadDir = Paths.get(dir).toAbsolutePath().normalize();
        Files.createDirectories(uploadDir);
        return uploadDir;
    }

    private String storeValidatedDocument(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Document file is empty.");
        }
        if (file.getSize() >= MAX_DOCUMENT_BYTES) {
            throw new IllegalArgumentException("Document size must be under 2 MB.");
        }

        String originalName = file.getOriginalFilename() == null ? "document.pdf" : file.getOriginalFilename();
        String lower = originalName.toLowerCase(Locale.ROOT);
        if (!(lower.endsWith(".pdf") || lower.endsWith(".jpg") || lower.endsWith(".jpeg"))) {
            throw new IllegalArgumentException("Only PDF, JPG, or JPEG files are supported.");
        }

        String baseName = Paths.get(originalName).getFileName().toString().replaceAll("[^a-zA-Z0-9._-]", "_");
        String storedName = UUID.randomUUID() + "_" + baseName;
        Path targetPath = getUploadDir().resolve(storedName).normalize();
        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        return storedName;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadDocument(@RequestParam("file") MultipartFile file) {
        try {
            String storedName = storeValidatedDocument(file);
            return ResponseEntity.ok(Map.of(
                    "storedName", storedName,
                    "originalName", file.getOriginalFilename() == null ? storedName : file.getOriginalFilename()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Could not store document on server."));
        }
    }

    @PostMapping("/{appId}/documents")
    public ResponseEntity<?> attachDocumentToApplication(
            @PathVariable int appId,
            @RequestParam("docType") String docType,
            @RequestParam("file") MultipartFile file) {
        try {
            String storedName = storeValidatedDocument(file);
            if (!loanDAO.updateDocumentPath(appId, docType, storedName)) {
                return ResponseEntity.badRequest().body(Map.of("error", "Could not attach document to application #" + appId));
            }
            return ResponseEntity.ok(Map.of(
                    "storedName", storedName,
                    "docType", docType
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Could not store document on server."));
        }
    }

    @GetMapping("/documents/{filename:.+}")
    public ResponseEntity<?> viewDocument(@PathVariable String filename) {
        try {
            Path uploadDir = getUploadDir();
            Path filePath = uploadDir.resolve(filename).normalize();
            if (!filePath.startsWith(uploadDir) || !Files.exists(filePath) || !Files.isRegularFile(filePath)) {
                return ResponseEntity.status(404).body(Map.of("error", "Document file not available on server."));
            }

            Resource resource = new UrlResource(filePath.toUri());
            String lower = filePath.getFileName().toString().toLowerCase(Locale.ROOT);
            MediaType mediaType = lower.endsWith(".pdf") ? MediaType.APPLICATION_PDF : MediaType.IMAGE_JPEG;

            return ResponseEntity.ok()
                    .contentType(mediaType)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filePath.getFileName().toString() + "\"")
                    .body(resource);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to read document."));
        }
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitApplication(@RequestBody LoanApplication app) {
        if (loanDAO.submitApplication(app)) {
            return ResponseEntity.ok(Map.of("message", "Application submitted successfully"));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Failed to submit application"));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<LoanApplication>> getUserApplications(@PathVariable int userId) {
        return ResponseEntity.ok(loanDAO.getApplicationsByUserId(userId));
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<LoanApplication>> getAllApplications() {
        return ResponseEntity.ok(loanDAO.getAllApplications());
    }

    @PostMapping("/admin/review/{appId}")
    public ResponseEntity<?> reviewApplication(@PathVariable int appId, @RequestBody Map<String, String> payload) {
        String status = payload.get("status");
        String comments = payload.get("comments");

        if (loanDAO.updateApplicationStatus(appId, status, comments)) {
            return ResponseEntity.ok(Map.of("message", "Status updated successfully"));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Failed to update status"));
    }
}
