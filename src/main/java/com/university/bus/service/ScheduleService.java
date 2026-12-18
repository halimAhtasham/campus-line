package com.university.bus.service;

import com.university.bus.dto.ScheduleRequest;
import com.university.bus.dto.ScheduleResponse;
import com.university.bus.entity.Bus;
import com.university.bus.entity.Route;
import com.university.bus.entity.Schedule;
import com.university.bus.exception.ResourceNotFoundException;
import com.university.bus.repository.BusRepository;
import com.university.bus.repository.RouteRepository;
import com.university.bus.repository.ScheduleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalTime;
import java.util.List;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;
    private final BusRepository busRepository;
    private final RouteRepository routeRepository;

    public ScheduleService(
            ScheduleRepository scheduleRepository,
            BusRepository busRepository,
            RouteRepository routeRepository) {

        this.scheduleRepository = scheduleRepository;
        this.busRepository = busRepository;
        this.routeRepository = routeRepository;
    }

    // GET all schedules
    public List<ScheduleResponse> getAllSchedules() {

        return scheduleRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET schedule by ID
    public ScheduleResponse getScheduleById(Long id) {

        Schedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Schedule not found with id: " + id));

        return toResponse(schedule);
    }

    // CREATE schedule
    public ScheduleResponse createSchedule(ScheduleRequest request) {

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bus not found with id: "
                                        + request.getBusId()));

        Route route = routeRepository.findById(request.getRouteId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Route not found with id: "
                                        + request.getRouteId()));

        Schedule schedule = new Schedule();

        schedule.setBus(bus);
        schedule.setRoute(route);
        schedule.setDepartureTime(request.getDepartureTime());

        Schedule savedSchedule =
                scheduleRepository.save(schedule);

        return toResponse(savedSchedule);
    }

    // UPDATE schedule
    public ScheduleResponse updateSchedule(
            Long id,
            ScheduleRequest request) {

        Schedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Schedule not found with id: " + id));

        Bus bus = busRepository.findById(request.getBusId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bus not found"));

        Route route = routeRepository.findById(request.getRouteId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Route not found"));

        schedule.setBus(bus);
        schedule.setRoute(route);
        schedule.setDepartureTime(request.getDepartureTime());

        Schedule updatedSchedule =
                scheduleRepository.save(schedule);

        return toResponse(updatedSchedule);
    }

    // DELETE schedule
    public void deleteSchedule(Long id) {

        Schedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Schedule not found with id: " + id));

        scheduleRepository.delete(schedule);
    }

    // FILTER BY TIME
    public List<ScheduleResponse> getSchedulesByTime(
            LocalTime departureTime) {

        return scheduleRepository
                .findByDepartureTime(departureTime)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // FILTER BY ROUTE
    public List<ScheduleResponse> getSchedulesByRoute(
            Long routeId) {

        return scheduleRepository
                .findByRouteId(routeId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Entity → Response DTO
    private ScheduleResponse toResponse(Schedule schedule) {

        ScheduleResponse response = new ScheduleResponse();

        response.setId(schedule.getId());

        response.setBusNumber(
                schedule.getBus().getBusNumber());

        response.setBusName(
                schedule.getBus().getBusName());

        response.setRouteName(
                schedule.getRoute().getRouteName());

        response.setStartLocation(
                schedule.getRoute().getStartLocation());

        response.setDestination(
                schedule.getRoute().getDestination());

        response.setDepartureTime(
                schedule.getDepartureTime());

        return response;
    }
}