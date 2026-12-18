package com.university.bus.controller;

import com.university.bus.dto.ScheduleRequest;
import com.university.bus.dto.ScheduleResponse;
import com.university.bus.service.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @GetMapping
    public List<ScheduleResponse> getAllSchedules() {
        return scheduleService.getAllSchedules();
    }

    @GetMapping("/route/{routeId}")
    public List<ScheduleResponse> getSchedulesByRoute(
            @PathVariable Long routeId) {

        return scheduleService.getSchedulesByRoute(routeId);
    }

    @GetMapping("/{id}")
    public ScheduleResponse getScheduleById(
            @PathVariable Long id) {

        return scheduleService.getScheduleById(id);
    }

    @PostMapping
    public ScheduleResponse createSchedule(
            @Valid @RequestBody ScheduleRequest request) {

        return scheduleService.createSchedule(request);
    }

    @PutMapping("/{id}")
    public ScheduleResponse updateSchedule(
            @PathVariable Long id,
            @Valid @RequestBody ScheduleRequest request) {

        return scheduleService.updateSchedule(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSchedule(@PathVariable Long id) {

        scheduleService.deleteSchedule(id);
    }

    @GetMapping("/time/{time}")
    public List<ScheduleResponse> getSchedulesByTime(
            @PathVariable LocalTime time) {

        return scheduleService.getSchedulesByTime(time);
    }

}