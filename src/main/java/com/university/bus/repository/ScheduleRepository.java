package com.university.bus.repository;

import com.university.bus.entity.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalTime;
import java.util.List;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {

    List<Schedule> findByDepartureTime(LocalTime departureTime);

    boolean existsByBusId(Long busId);

    boolean existsByRouteId(Long routeId);

    List<Schedule> findByRouteId(Long routeId);
}