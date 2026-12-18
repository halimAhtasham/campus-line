package com.university.bus.service;

import com.university.bus.dto.AdminCreateRequest;
import com.university.bus.dto.AdminPasswordResetRequest;
import com.university.bus.dto.PasswordChangeRequest;
import com.university.bus.entity.Role;
import com.university.bus.entity.User;
import com.university.bus.exception.ResourceNotFoundException;
import com.university.bus.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.university.bus.dto.AdminResponse;
import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Create new admin
    public String createAdmin(AdminCreateRequest request) {

        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new IllegalArgumentException(
                    "Username already exists");
        }

        User admin = new User();

        admin.setUsername(request.getUsername());
        admin.setPassword(
                passwordEncoder.encode(request.getPassword()));
        admin.setRole(Role.ADMIN);

        userRepository.save(admin);

        return "Admin created successfully";
    }

    // Change own password
    public String changePassword(
            String username,
            PasswordChangeRequest request) {

        User admin = userRepository.findByUsername(username)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Admin not found"));

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                admin.getPassword())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect");
        }

        admin.setPassword(
                passwordEncoder.encode(
                        request.getNewPassword()));

        userRepository.save(admin);

        return "Password changed successfully";
    }

    // Reset another admin's password
    public String resetAdminPassword(
            Long adminId,
            String currentAdminUsername,
            AdminPasswordResetRequest request) {

        User targetAdmin = userRepository.findById(adminId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Admin not found with id: " + adminId));

        // Prevent an admin from using the reset endpoint on themselves
        if (targetAdmin.getUsername()
                .equals(currentAdminUsername)) {

            throw new IllegalArgumentException(
                    "You cannot reset your own password. " +
                            "Use the change password endpoint.");
        }

        // Make sure the target user is actually an ADMIN
        if (targetAdmin.getRole() != Role.ADMIN) {

            throw new IllegalArgumentException(
                    "The selected user is not an admin");
        }

        targetAdmin.setPassword(
                passwordEncoder.encode(
                        request.getNewPassword()));

        userRepository.save(targetAdmin);

        return "Admin password reset successfully";
    }

    // Remove another admin. Nobody can remove themselves, so one admin always remains.
    public void deleteAdmin(Long adminId, String currentAdminUsername) {

        User target = userRepository.findById(adminId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Admin not found with id: " + adminId));

        if (target.getUsername().equals(currentAdminUsername)) {
            throw new IllegalArgumentException("You cannot delete your own account.");
        }

        userRepository.delete(target);
    }

    // Count admins
    public long getAdminCount() {

        return userRepository.countByRole(Role.ADMIN);
    }

    // Get all admins
    public List<AdminResponse> getAllAdmins() {

        return userRepository.findAll()
                .stream()
                .filter(user -> user.getRole() == Role.ADMIN)
                .map(user ->
                        new AdminResponse(
                                user.getId(),
                                user.getUsername()
                        ))
                .toList();
    }
}