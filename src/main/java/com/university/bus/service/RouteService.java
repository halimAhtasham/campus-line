package com.university.bus.service;

import com.university.bus.dto.RouteRequest;
import com.university.bus.dto.RouteResponse;
import com.university.bus.entity.Route;
import com.university.bus.exception.ResourceNotFoundException;
import com.university.bus.repository.RouteRepository;
import com.university.bus.repository.ScheduleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RouteService {

    private final RouteRepository routeRepository;
    private final ScheduleRepository scheduleRepository;

    public RouteService(RouteRepository routeRepository, ScheduleRepository scheduleRepository) {
        this.routeRepository = routeRepository;
        this.scheduleRepository = scheduleRepository;
    }

    // GET all routes
    public List<RouteResponse> getAllRoutes() {

        return routeRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET route by ID
    public RouteResponse getRouteById(Long id) {

        Route route = routeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Route not found with id: " + id));

        return toResponse(route);
    }

    // CREATE route
    public RouteResponse createRoute(RouteRequest request) {

        Route route = new Route();

        route.setRouteName(request.getRouteName());
        route.setStartLocation(request.getStartLocation());
        route.setDestination(request.getDestination());

        Route savedRoute = routeRepository.save(route);

        return toResponse(savedRoute);
    }

    // UPDATE route
    public RouteResponse updateRoute(Long id, RouteRequest request) {

        Route existingRoute = routeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Route not found with id: " + id));

        existingRoute.setRouteName(request.getRouteName());
        existingRoute.setStartLocation(request.getStartLocation());
        existingRoute.setDestination(request.getDestination());

        Route updatedRoute = routeRepository.save(existingRoute);

        return toResponse(updatedRoute);
    }

    // DELETE route
    public void deleteRoute(Long id) {

        Route route = routeRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Route not found with id: " + id));

        if (scheduleRepository.existsByRouteId(id)) {
            throw new IllegalArgumentException("This route is in a schedule. Delete or change that schedule first.");
        }

        routeRepository.delete(route);
    }

    // Entity → Response DTO
    private RouteResponse toResponse(Route route) {

        RouteResponse response = new RouteResponse();

        response.setId(route.getId());
        response.setRouteName(route.getRouteName());
        response.setStartLocation(route.getStartLocation());
        response.setDestination(route.getDestination());

        return response;
    }
}