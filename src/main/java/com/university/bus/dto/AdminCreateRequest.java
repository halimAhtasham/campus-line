package com.university.bus.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminCreateRequest {

    @NotBlank(message = "Username is required")
    @Pattern(regexp = "[A-Za-z0-9._-]{3,40}", message = "Username must be 3-40 letters, numbers, dots, dashes or underscores")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 10, max = 72, message = "Password must be 10 to 72 characters")
    private String password;
}