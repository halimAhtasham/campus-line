package com.university.bus.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PasswordChangeRequest {

    @NotBlank(message = "Current password is required")
    @Size(max = 100)
    private String currentPassword;

    @NotBlank(message = "New password is required")
    @Size(min = 10, max = 72, message = "Password must be 10 to 72 characters")
    private String newPassword;
}