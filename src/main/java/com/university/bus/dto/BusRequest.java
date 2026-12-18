package com.university.bus.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BusRequest {

    @NotBlank(message = "Bus number is required")
    @Size(max = 30, message = "Bus number is too long")
    private String busNumber;

    @NotBlank(message = "Bus name is required")
    @Size(max = 80, message = "Bus name is too long")
    private String busName;
}