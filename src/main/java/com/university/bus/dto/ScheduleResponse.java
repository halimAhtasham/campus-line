package com.university.bus.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalTime;

@Getter
@Setter
public class ScheduleResponse {

    private Long id;

    private String busNumber;
    private String busName;

    private String routeName;
    private String startLocation;
    private String destination;

    private LocalTime departureTime;
}