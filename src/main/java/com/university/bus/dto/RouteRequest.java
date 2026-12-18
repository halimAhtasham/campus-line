package com.university.bus.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RouteRequest {

    @NotBlank(message = "Route name is required")
    @Size(max = 80, message = "Route name is too long")
    private String routeName;

    @NotBlank(message = "Start location is required")
    @Size(max = 80, message = "Start location is too long")
    private String startLocation;

    @NotBlank(message = "Destination is required")
    @Size(max = 80, message = "Destination is too long")
    private String destination;
}