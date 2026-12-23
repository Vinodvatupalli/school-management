package com.oakridge.school.controller;

import com.oakridge.school.exception.ResourceNotFoundException;
import com.oakridge.school.model.Student;
import com.oakridge.school.repository.AttendanceRecordRepository;
import com.oakridge.school.repository.EnrollmentRepository;
import com.oakridge.school.repository.StudentRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;

    public StudentController(
            StudentRepository studentRepository,
            EnrollmentRepository enrollmentRepository,
            AttendanceRecordRepository attendanceRecordRepository) {
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
    }

    @GetMapping
    public List<Student> getAll(@RequestParam(required = false) String q,
                                @RequestParam(required = false) String grade,
                                @RequestParam(required = false) String status) {
        return studentRepository.findAll().stream()
                .filter(s -> q == null || q.isBlank()
                        || s.getFullName().toLowerCase().contains(q.toLowerCase())
                        || s.getStudentCode().toLowerCase().contains(q.toLowerCase())
                        || s.getEmail().toLowerCase().contains(q.toLowerCase()))
                .filter(s -> grade == null || grade.isBlank() || grade.equalsIgnoreCase("ALL")
                        || grade.equalsIgnoreCase(s.getGradeLevel()))
                .filter(s -> status == null || status.isBlank() || status.equalsIgnoreCase("ALL")
                        || status.equalsIgnoreCase(s.getStatus()))
                .toList();
    }

    @GetMapping("/{id}")
    public Student getById(@PathVariable Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student create(@Valid @RequestBody Student student) {
        if (studentRepository.existsByEmailIgnoreCase(student.getEmail())) {
            throw new IllegalArgumentException("A student with email " + student.getEmail() + " already exists.");
        }
        if (student.getStudentCode() == null || student.getStudentCode().isBlank()) {
            long nextNum = studentRepository.count() + 1001;
            String code = "STU-" + nextNum;
            while (studentRepository.existsByStudentCodeIgnoreCase(code)) {
                nextNum++;
                code = "STU-" + nextNum;
            }
            student.setStudentCode(code);
        } else if (studentRepository.existsByStudentCodeIgnoreCase(student.getStudentCode())) {
            throw new IllegalArgumentException("Student code " + student.getStudentCode() + " already exists.");
        }
        if (student.getStatus() == null || student.getStatus().isBlank()) {
            student.setStatus("ACTIVE");
        }
        if (student.getEnrollmentDate() == null) {
            student.setEnrollmentDate(LocalDate.now());
        }
        return studentRepository.save(student);
    }

    @PutMapping("/{id}")
    public Student update(@PathVariable Long id, @Valid @RequestBody Student updated) {
        Student existing = getById(id);
        if (!existing.getEmail().equalsIgnoreCase(updated.getEmail())
                && studentRepository.existsByEmailIgnoreCase(updated.getEmail())) {
            throw new IllegalArgumentException("A student with email " + updated.getEmail() + " already exists.");
        }
        existing.setFullName(updated.getFullName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setGradeLevel(updated.getGradeLevel());
        existing.setSection(updated.getSection());
        existing.setDateOfBirth(updated.getDateOfBirth());
        existing.setGuardianName(updated.getGuardianName());
        existing.setGuardianPhone(updated.getGuardianPhone());
        existing.setAddress(updated.getAddress());
        if (updated.getStatus() != null && !updated.getStatus().isBlank()) {
            existing.setStatus(updated.getStatus());
        }
        return studentRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) {
        Student existing = getById(id);
        attendanceRecordRepository.deleteByStudentId(existing.getId());
        enrollmentRepository.deleteByStudentId(existing.getId());
        studentRepository.delete(existing);
    }
}
