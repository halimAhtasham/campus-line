package com.university.bus.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

// Lets a refresh or bookmark on a website page load the React app.
@Controller
public class PageController {

    @GetMapping({"/login", "/admin", "/admin/buses", "/admin/routes", "/admin/schedules"})
    public String page() {
        return "forward:/index.html";
    }
}
