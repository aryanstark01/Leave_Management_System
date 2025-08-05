package com.leave.controller;

import com.leave.entity.Holiday;
import com.leave.service.HolidayService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;

@RestController
@RequestMapping("/api/holidays")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class HolidayController {

    private static final Logger logger = LoggerFactory.getLogger(HolidayController.class);

    @Autowired
    private HolidayService holidayService;

   
    @PostMapping
    public ResponseEntity<?> addHoliday(@RequestBody Holiday holiday) {
        try {
            logger.info("Adding holiday: {}", holiday);
            Holiday result = holidayService.addHoliday(holiday);
            logger.info("Holiday added successfully: {}", result.getId());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error adding holiday: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error adding holiday: " + e.getMessage());
        }
    }

    
    @GetMapping
    public ResponseEntity<?> getAllHolidays() {
        try {
            List<Holiday> result = holidayService.getAllHolidays();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching holidays: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching holidays: " + e.getMessage());
        }
    }

    // Get upcoming holidays
    @GetMapping("/upcoming")
    public ResponseEntity<?> getUpcomingHolidays() {
        try {
            List<Holiday> result = holidayService.getUpcomingHolidays();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching upcoming holidays: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching upcoming holidays: " + e.getMessage());
        }
    }

    // Get holidays by year
    @GetMapping("/year/{year}")
    public ResponseEntity<?> getHolidaysByYear(@PathVariable int year) {
        try {
            List<Holiday> result = holidayService.getHolidaysByYear(year);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error fetching holidays for year {}: {}", year, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error fetching holidays: " + e.getMessage());
        }
    }

    // Admin deletes a holiday
    @DeleteMapping("/{holidayId}")
    public ResponseEntity<?> deleteHoliday(@PathVariable Long holidayId) {
        try {
            logger.info("Deleting holiday: {}", holidayId);
            holidayService.deleteHoliday(holidayId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Error deleting holiday {}: {}", holidayId, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error deleting holiday: " + e.getMessage());
        }
    }

    // Check if a date is a holiday
    @GetMapping("/is-holiday")
    public ResponseEntity<?> isHoliday(@RequestParam String date) {
        try {
            boolean result = holidayService.isHoliday(java.time.LocalDate.parse(date));
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            logger.error("Error checking if date {} is holiday: {}", date, e.getMessage(), e);
            return ResponseEntity.badRequest().body("Error checking holiday: " + e.getMessage());
        }
    }
} 