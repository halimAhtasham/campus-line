package com.university.bus.controller;

import com.university.bus.dto.AdminCreateRequest;
import com.university.bus.dto.AdminPasswordResetRequest;
import com.university.bus.dto.PasswordChangeRequest;
import com.university.bus.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.university.bus.dto.AdminResponse;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(AdminController.class);

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Create another admin
    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public String createAdmin(
            @Valid @RequestBody AdminCreateRequest request) {

        log.info("Admin account created: {}", request.getUsername());
        return adminService.createAdmin(request);
    }

    // Change own password
    @PutMapping("/password")
    public String changePassword(
            @Valid @RequestBody PasswordChangeRequest request,
            Authentication authentication) {

        log.info("{} changed their own password", authentication.getName());
        return adminService.changePassword(
                authentication.getName(),
                request);
    }

    // Get all admins
    @GetMapping("/users")
    public List<AdminResponse> getAllAdmins() {

        return adminService.getAllAdmins();
    }

    // Reset another admin's password
    @PutMapping("/users/{id}/reset-password")
    public String resetAdminPassword(
            @PathVariable Long id,
            @Valid @RequestBody AdminPasswordResetRequest request,
            Authentication authentication) {

        log.info("{} reset the password of admin id {}", authentication.getName(), id);
        return adminService.resetAdminPassword(
                id,
                authentication.getName(),
                request);
    }

    // Remove another admin
    @DeleteMapping("/users/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAdmin(
            @PathVariable Long id,
            Authentication authentication) {

        log.info("{} deleted admin id {}", authentication.getName(), id);
        adminService.deleteAdmin(id, authentication.getName());
    }

    // Get total number of admins
    @GetMapping("/count")
    public long getAdminCount() {

        return adminService.getAdminCount();
    }
}