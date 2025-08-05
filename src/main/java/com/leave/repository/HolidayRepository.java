package com.leave.repository;

import com.leave.entity.Holiday;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface HolidayRepository extends JpaRepository<Holiday, Long> {
    
    List<Holiday> findByDateBetweenOrderByDate(LocalDate startDate, LocalDate endDate);
    
    @Query("SELECT h FROM Holiday h WHERE h.date >= :currentDate ORDER BY h.date")
    List<Holiday> findUpcomingHolidays(@Param("currentDate") LocalDate currentDate);
    
    boolean existsByDate(LocalDate date);
    
    @Query("SELECT h FROM Holiday h WHERE YEAR(h.date) = :year ORDER BY h.date")
    List<Holiday> findByYear(@Param("year") int year);
} 