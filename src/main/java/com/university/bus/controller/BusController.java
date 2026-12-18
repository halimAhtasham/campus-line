package com.university.bus.controller;

import com.university.bus.dto.BusRequest;
import com.university.bus.dto.BusResponse;
import com.university.bus.service.BusService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/buses")
public class BusController {

    private final BusService busService;

    public BusController(BusService busService) {
        this.busService = busService;
    }

    // GET all buses
    @GetMapping
    public List<BusResponse> getAllBuses() {
        return busService.getAllBuses();
    }

    // GET bus by ID
    @GetMapping("/{id}")
    public BusResponse getBusById(@PathVariable Long id) {
        return busService.getBusById(id);
    }

    // CREATE bus
    @PostMapping
    public BusResponse createBus(
            @Valid @RequestBody BusRequest request) {

        return busService.createBus(request);
    }

    // UPDATE bus
    @PutMapping("/{id}")
    public BusResponse updateBus(
            @PathVariable Long id,
            @Valid @RequestBody BusRequest request) {

        return busService.updateBus(id, request);
    }

    // DELETE bus
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBus(@PathVariable Long id) {

        busService.deleteBus(id);
    }
}