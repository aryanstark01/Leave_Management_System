package com.leave.service;

import com.leave.entity.Holiday;
import java.time.LocalDate;
import java.util.List;

public interface HolidayService {
    Holiday addHoliday(Holiday holiday);
    List<Holiday> getAllHolidays();
    List<Holiday> getUpcomingHolidays();
    List<Holiday> getHolidaysByYear(int year);
    void deleteHoliday(Long holidayId);
    boolean isHoliday(LocalDate date);
} 