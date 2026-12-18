package com.university.bus.service;

import com.university.bus.dto.BusRequest;
import com.university.bus.dto.BusResponse;
import com.university.bus.entity.Bus;
import com.university.bus.exception.ResourceNotFoundException;
import com.university.bus.repository.BusRepository;
import com.university.bus.repository.ScheduleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BusService {

    private final BusRepository busRepository;
    private final ScheduleRepository scheduleRepository;

    public BusService(BusRepository busRepository, ScheduleRepository scheduleRepository) {
        this.busRepository = busRepository;
        this.scheduleRepository = scheduleRepository;
    }

    // GET all buses
    public List<BusResponse> getAllBuses() {

        return busRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET bus by ID
    public BusResponse getBusById(Long id) {

        Bus bus = busRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bus not found with id: " + id));

        return toResponse(bus);
    }

    // CREATE bus
    public BusResponse createBus(BusRequest request) {

        if (busRepository.existsByBusNumberIgnoreCase(request.getBusNumber())) {
            throw new IllegalArgumentException("Another bus already has this number.");
        }

        Bus bus = new Bus();

        bus.setBusNumber(request.getBusNumber());
        bus.setBusName(request.getBusName());

        Bus savedBus = busRepository.save(bus);

        return toResponse(savedBus);
    }

    // UPDATE bus
    public BusResponse updateBus(Long id, BusRequest request) {

        Bus existingBus = busRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bus not found with id: " + id));

        if (busRepository.existsByBusNumberIgnoreCaseAndIdNot(request.getBusNumber(), id)) {
            throw new IllegalArgumentException("Another bus already has this number.");
        }

        existingBus.setBusNumber(request.getBusNumber());
        existingBus.setBusName(request.getBusName());

        Bus updatedBus = busRepository.save(existingBus);

        return toResponse(updatedBus);
    }

    // DELETE bus
    public void deleteBus(Long id) {

        Bus bus = busRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Bus not found with id: " + id));

        if (scheduleRepository.existsByBusId(id)) {
            throw new IllegalArgumentException("This bus is in a schedule. Delete or change that schedule first.");
        }

        busRepository.delete(bus);
    }

    // Convert Entity → Response DTO
    private BusResponse toResponse(Bus bus) {

        BusResponse response = new BusResponse();

        response.setId(bus.getId());
        response.setBusNumber(bus.getBusNumber());
        response.setBusName(bus.getBusName());

        return response;
    }
}