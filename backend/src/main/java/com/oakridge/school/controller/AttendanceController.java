package com.oakridge.school.controller;

import com.oakridge.school.exception.ResourceNotFoundException;
import com.oakridge.school.model.AttendanceRecord;
import com.oakridge.school.model.Course;
import com.oakridge.school.model.Student;
import com.oakridge.school.repository.AttendanceRecordRepository;
import com.oakridge.school.repository.CourseRepository;
import com.oakridge.school.repository.StudentRepository;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceRecordRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;

    public AttendanceController(
            AttendanceRecordRepository attendanceRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository) {
        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
    }

    public record AttendanceEntry(Long studentId, String status, String remarks) {}
    public record BulkAttendanceRequest(
            Long courseId,
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            List<AttendanceEntry> entries
    ) {}

    @GetMapping
    public List<AttendanceRecord> getAttendance(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long studentId) {
        if (courseId != null && date != null) {
            return attendanceRepository.findByCourseIdAndAttendanceDate(courseId, date);
        }
        if (studentId != null) {
            return attendanceRepository.findByStudentIdOrderByAttendanceDateDesc(studentId);
        }
        return attendanceRepository.findAll();
    }

    @PostMapping("/bulk")
    public List<AttendanceRecord> saveBulk(@RequestBody BulkAttendanceRequest req) {
        if (req.courseId() == null || req.date() == null || req.entries() == null) {
            throw new IllegalArgumentException("courseId, date, and entries are required.");
        }
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + req.courseId()));

        List<AttendanceRecord> saved = new ArrayList<>();
        for (AttendanceEntry entry : req.entries()) {
            Student student = studentRepository.findById(entry.studentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + entry.studentId()));
            AttendanceRecord record = attendanceRepository
                    .findByStudentIdAndCourseIdAndAttendanceDate(student.getId(), course.getId(), req.date())
                    .orElseGet(AttendanceRecord::new);
            record.setStudent(student);
            record.setCourse(course);
            record.setAttendanceDate(req.date());
            record.setStatus(entry.status() != null ? entry.status() : "PRESENT");
            record.setRemarks(entry.remarks());
            saved.add(attendanceRepository.save(record));
        }
        return saved;
    }
}
