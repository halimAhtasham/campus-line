package com.university.bus.controller;

import com.university.bus.dto.RouteRequest;
import com.university.bus.dto.RouteResponse;
import com.university.bus.service.RouteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/routes")
public class RouteController {

    private final RouteService routeService;

    public RouteController(RouteService routeService) {
        this.routeService = routeService;
    }

    // GET all routes
    @GetMapping
    public List<RouteResponse> getAllRoutes() {
        return routeService.getAllRoutes();
    }

    // GET route by ID
    @GetMapping("/{id}")
    public RouteResponse getRouteById(@PathVariable Long id) {
        return routeService.getRouteById(id);
    }

    // CREATE route
    @PostMapping
    public RouteResponse createRoute(
            @Valid @RequestBody RouteRequest request) {

        return routeService.createRoute(request);
    }

    // UPDATE route
    @PutMapping("/{id}")
    public RouteResponse updateRoute(
            @PathVariable Long id,
            @Valid @RequestBody RouteRequest request) {

        return routeService.updateRoute(id, request);
    }

    // DELETE route
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoute(@PathVariable Long id) {

        routeService.deleteRoute(id);
    }
}