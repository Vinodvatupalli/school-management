package com.oakridge.school.repository;

import com.oakridge.school.model.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByCourseIdAndAttendanceDate(Long courseId, LocalDate attendanceDate);
    List<AttendanceRecord> findByStudentIdOrderByAttendanceDateDesc(Long studentId);
    Optional<AttendanceRecord> findByStudentIdAndCourseIdAndAttendanceDate(Long studentId, Long courseId, LocalDate attendanceDate);
    long countByStatusIgnoreCase(String status);
    void deleteByStudentId(Long studentId);
    void deleteByCourseId(Long courseId);
}
