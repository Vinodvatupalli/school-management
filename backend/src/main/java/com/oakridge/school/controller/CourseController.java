package com.oakridge.school.controller;

import com.oakridge.school.exception.ResourceNotFoundException;
import com.oakridge.school.model.Course;
import com.oakridge.school.model.Teacher;
import com.oakridge.school.repository.AttendanceRecordRepository;
import com.oakridge.school.repository.CourseRepository;
import com.oakridge.school.repository.EnrollmentRepository;
import com.oakridge.school.repository.TeacherRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseRepository courseRepository;
    private final TeacherRepository teacherRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;

    public CourseController(
            CourseRepository courseRepository,
            TeacherRepository teacherRepository,
            EnrollmentRepository enrollmentRepository,
            AttendanceRecordRepository attendanceRecordRepository) {
        this.courseRepository = courseRepository;
        this.teacherRepository = teacherRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
    }

    public record CourseRequest(
            String courseCode,
            String title,
            String description,
            String department,
            String gradeLevel,
            Integer credits,
            String schedule,
            String room,
            Integer maxCapacity,
            Long teacherId
    ) {}

    @GetMapping
    public List<Map<String, Object>> getAll(@RequestParam(required = false) String q,
                                            @RequestParam(required = false) String department) {
        return courseRepository.findAll().stream()
                .filter(c -> q == null || q.isBlank()
                        || c.getTitle().toLowerCase().contains(q.toLowerCase())
                        || c.getCourseCode().toLowerCase().contains(q.toLowerCase()))
                .filter(c -> department == null || department.isBlank() || department.equalsIgnoreCase("ALL")
                        || department.equalsIgnoreCase(c.getDepartment()))
                .map(this::toCourseDto)
                .toList();
    }

    @GetMapping("/{id}")
    public Map<String, Object> getById(@PathVariable Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
        return toCourseDto(course);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> create(@Valid @RequestBody CourseRequest req) {
        if (req.courseCode() == null || req.courseCode().isBlank()) {
            throw new IllegalArgumentException("Course code is required.");
        }
        if (req.title() == null || req.title().isBlank()) {
            throw new IllegalArgumentException("Course title is required.");
        }
        if (req.department() == null || req.department().isBlank()) {
            throw new IllegalArgumentException("Department is required.");
        }
        if (courseRepository.existsByCourseCodeIgnoreCase(req.courseCode())) {
            throw new IllegalArgumentException("Course code " + req.courseCode() + " already exists.");
        }
        Course course = new Course();
        applyRequest(course, req);
        return toCourseDto(courseRepository.save(course));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody CourseRequest req) {
        Course existing = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
        if (req.courseCode() != null && !existing.getCourseCode().equalsIgnoreCase(req.courseCode())
                && courseRepository.existsByCourseCodeIgnoreCase(req.courseCode())) {
            throw new IllegalArgumentException("Course code " + req.courseCode() + " already exists.");
        }
        applyRequest(existing, req);
        return toCourseDto(courseRepository.save(existing));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) {
        Course existing = courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + id));
        attendanceRecordRepository.deleteByCourseId(existing.getId());
        enrollmentRepository.deleteByCourseId(existing.getId());
        courseRepository.delete(existing);
    }

    private void applyRequest(Course course, CourseRequest req) {
        if (req.courseCode() != null) course.setCourseCode(req.courseCode().trim().toUpperCase());
        if (req.title() != null) course.setTitle(req.title().trim());
        course.setDescription(req.description());
        if (req.department() != null) course.setDepartment(req.department().trim());
        course.setGradeLevel(req.gradeLevel());
        course.setCredits(req.credits() != null && req.credits() > 0 ? req.credits() : 3);
        course.setSchedule(req.schedule());
        course.setRoom(req.room());
        course.setMaxCapacity(req.maxCapacity() != null && req.maxCapacity() > 0 ? req.maxCapacity() : 30);
        if (req.teacherId() != null) {
            Teacher teacher = teacherRepository.findById(req.teacherId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with id: " + req.teacherId()));
            course.setTeacher(teacher);
        } else {
            course.setTeacher(null);
        }
    }

    private Map<String, Object> toCourseDto(Course c) {
        long enrolledCount = enrollmentRepository.countByCourseIdAndStatusIgnoreCase(c.getId(), "ENROLLED");
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", c.getId());
        dto.put("courseCode", c.getCourseCode());
        dto.put("title", c.getTitle());
        dto.put("description", c.getDescription());
        dto.put("department", c.getDepartment());
        dto.put("gradeLevel", c.getGradeLevel());
        dto.put("credits", c.getCredits());
        dto.put("schedule", c.getSchedule());
        dto.put("room", c.getRoom());
        dto.put("maxCapacity", c.getMaxCapacity());
        dto.put("enrolledCount", enrolledCount);
        dto.put("teacher", c.getTeacher());
        return dto;
    }
}
