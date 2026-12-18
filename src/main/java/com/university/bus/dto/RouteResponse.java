package com.university.bus.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RouteResponse {

    private Long id;

    private String routeName;

    private String startLocation;

    private String destination;
}