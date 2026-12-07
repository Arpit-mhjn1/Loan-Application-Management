package controller;

import dao.LoanApplicationDAO;
import model.LoanApplication;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/loans")
@CrossOrigin(origins = "*") // For development
public class LoanController {

    @Autowired
    private LoanApplicationDAO loanDAO;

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
