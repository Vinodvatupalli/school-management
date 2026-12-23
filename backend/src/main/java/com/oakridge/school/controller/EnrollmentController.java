package com.oakridge.school.controller;

import com.oakridge.school.exception.ResourceNotFoundException;
import com.oakridge.school.model.Course;
import com.oakridge.school.model.Enrollment;
import com.oakridge.school.model.Student;
import com.oakridge.school.repository.CourseRepository;
import com.oakridge.school.repository.EnrollmentRepository;
import com.oakridge.school.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;

    public EnrollmentController(
            EnrollmentRepository enrollmentRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
    }

    public record EnrollmentRequest(Long studentId, Long courseId, String grade, String status) {}
    public record EnrollmentUpdateRequest(String grade, String status) {}

    @GetMapping
    public List<Enrollment> getAll(@RequestParam(required = false) Long studentId,
                                   @RequestParam(required = false) Long courseId) {
        if (studentId != null) {
            return enrollmentRepository.findByStudentId(studentId);
        }
        if (courseId != null) {
            return enrollmentRepository.findByCourseId(courseId);
        }
        return enrollmentRepository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment create(@RequestBody EnrollmentRequest req) {
        if (req.studentId() == null || req.courseId() == null) {
            throw new IllegalArgumentException("Both studentId and courseId are required.");
        }
        if (enrollmentRepository.findByStudentIdAndCourseId(req.studentId(), req.courseId()).isPresent()) {
            throw new IllegalArgumentException("Student is already enrolled in this course.");
        }
        Student student = studentRepository.findById(req.studentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + req.studentId()));
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found with id: " + req.courseId()));

        long currentEnrolled = enrollmentRepository.countByCourseIdAndStatusIgnoreCase(course.getId(), "ENROLLED");
        if (currentEnrolled >= course.getMaxCapacity()) {
            throw new IllegalArgumentException("Course " + course.getCourseCode() + " has reached maximum capacity.");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setEnrolledDate(LocalDate.now());
        enrollment.setGrade(req.grade() != null && !req.grade().isBlank() ? req.grade() : "In Progress");
        enrollment.setStatus(req.status() != null && !req.status().isBlank() ? req.status() : "ENROLLED");
        return enrollmentRepository.save(enrollment);
    }

    @PatchMapping("/{id}")
    public Enrollment update(@PathVariable Long id, @RequestBody EnrollmentUpdateRequest req) {
        Enrollment existing = enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
        if (req.grade() != null) {
            existing.setGrade(req.grade());
        }
        if (req.status() != null && !req.status().isBlank()) {
            existing.setStatus(req.status());
        }
        return enrollmentRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        Enrollment existing = enrollmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found with id: " + id));
        enrollmentRepository.delete(existing);
    }
}
