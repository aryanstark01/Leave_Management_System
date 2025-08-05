package com.leave.service.impl;

import com.leave.entity.Holiday;
import com.leave.exception.BadRequestException;
import com.leave.exception.ResourceNotFoundException;
import com.leave.repository.HolidayRepository;
import com.leave.service.HolidayService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
public class HolidayServiceImpl implements HolidayService {

    @Autowired
    private HolidayRepository holidayRepository;

    @Override
    @Transactional
    public Holiday addHoliday(Holiday holiday) {
        if (holidayRepository.existsByDate(holiday.getDate())) {
            throw new BadRequestException("Holiday already exists for this date");
        }
        return holidayRepository.save(holiday);
    }

    @Override
    public List<Holiday> getAllHolidays() {
        return holidayRepository.findAll();
    }

    @Override
    public List<Holiday> getUpcomingHolidays() {
        return holidayRepository.findUpcomingHolidays(LocalDate.now());
    }

    @Override
    public List<Holiday> getHolidaysByYear(int year) {
        return holidayRepository.findByYear(year);
    }

    @Override
    @Transactional
    public void deleteHoliday(Long holidayId) {
        Holiday holiday = holidayRepository.findById(holidayId)
                .orElseThrow(() -> new ResourceNotFoundException("Holiday", "id", holidayId));
        holidayRepository.delete(holiday);
    }

    @Override
    public boolean isHoliday(LocalDate date) {
        return holidayRepository.existsByDate(date);
    }
} 