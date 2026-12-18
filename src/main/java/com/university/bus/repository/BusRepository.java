package com.university.bus.repository;

import com.university.bus.entity.Bus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusRepository extends JpaRepository<Bus, Long> {

    boolean existsByBusNumberIgnoreCase(String busNumber);

    boolean existsByBusNumberIgnoreCaseAndIdNot(String busNumber, Long id);

}