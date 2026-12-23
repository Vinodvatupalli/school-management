package com.oakridge.school.controller;

import com.oakridge.school.model.Course;
import com.oakridge.school.model.Enrollment;
import com.oakridge.school.repository.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AttendanceRecordRepository attendanceRepository;

    public DashboardController(
            StudentRepository studentRepository,
            TeacherRepository teacherRepository,
            CourseRepository courseRepository,
            EnrollmentRepository enrollmentRepository,
            AttendanceRecordRepository attendanceRepository) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.attendanceRepository = attendanceRepository;
    }

    @GetMapping("/summary")
    public Map<String, Object> getSummary() {
        long totalStudents = studentRepository.count();
        long activeStudents = studentRepository.countByStatusIgnoreCase("ACTIVE");
        long totalTeachers = teacherRepository.count();
        long activeTeachers = teacherRepository.countByStatusIgnoreCase("ACTIVE");
        long totalCourses = courseRepository.count();
        long totalEnrollments = enrollmentRepository.count();

        long totalAttendance = attendanceRepository.count();
        long presentOrLate = attendanceRepository.countByStatusIgnoreCase("PRESENT")
                + attendanceRepository.countByStatusIgnoreCase("LATE");
        double attendanceRate = totalAttendance == 0
                ? 100.0
                : Math.round(((double) presentOrLate / totalAttendance) * 1000.0) / 10.0;

        List<Enrollment> allEnrollments = enrollmentRepository.findAll();
        List<Enrollment> recentEnrollments = allEnrollments.stream()
                .sorted(Comparator.comparing(Enrollment::getId).reversed())
                .limit(6)
                .toList();

        List<Map<String, Object>> courseCapacities = new ArrayList<>();
        for (Course c : courseRepository.findAll()) {
            long enrolled = enrollmentRepository.countByCourseIdAndStatusIgnoreCase(c.getId(), "ENROLLED");
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", c.getId());
            item.put("courseCode", c.getCourseCode());
            item.put("title", c.getTitle());
            item.put("department", c.getDepartment());
            item.put("teacherName", c.getTeacher() != null ? c.getTeacher().getFullName() : "Unassigned");
            item.put("enrolled", enrolled);
            item.put("maxCapacity", c.getMaxCapacity());
            courseCapacities.add(item);
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalStudents", totalStudents);
        summary.put("activeStudents", activeStudents);
        summary.put("totalTeachers", totalTeachers);
        summary.put("activeTeachers", activeTeachers);
        summary.put("totalCourses", totalCourses);
        summary.put("totalEnrollments", totalEnrollments);
        summary.put("attendanceRate", attendanceRate);
        summary.put("recentEnrollments", recentEnrollments);
        summary.put("courseCapacities", courseCapacities);
        return summary;
    }
}
