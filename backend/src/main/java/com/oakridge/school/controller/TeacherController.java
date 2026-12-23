package com.oakridge.school.controller;

import com.oakridge.school.exception.ResourceNotFoundException;
import com.oakridge.school.model.Course;
import com.oakridge.school.model.Teacher;
import com.oakridge.school.repository.CourseRepository;
import com.oakridge.school.repository.TeacherRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/teachers")
public class TeacherController {

    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;

    public TeacherController(TeacherRepository teacherRepository, CourseRepository courseRepository) {
        this.teacherRepository = teacherRepository;
        this.courseRepository = courseRepository;
    }

    @GetMapping
    public List<Teacher> getAll(@RequestParam(required = false) String q,
                                @RequestParam(required = false) String department) {
        return teacherRepository.findAll().stream()
                .filter(t -> q == null || q.isBlank()
                        || t.getFullName().toLowerCase().contains(q.toLowerCase())
                        || t.getEmployeeCode().toLowerCase().contains(q.toLowerCase())
                        || t.getEmail().toLowerCase().contains(q.toLowerCase()))
                .filter(t -> department == null || department.isBlank() || department.equalsIgnoreCase("ALL")
                        || department.equalsIgnoreCase(t.getDepartment()))
                .toList();
    }

    @GetMapping("/{id}")
    public Teacher getById(@PathVariable Long id) {
        return teacherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Teacher create(@Valid @RequestBody Teacher teacher) {
        if (teacherRepository.existsByEmailIgnoreCase(teacher.getEmail())) {
            throw new IllegalArgumentException("A teacher with email " + teacher.getEmail() + " already exists.");
        }
        if (teacher.getEmployeeCode() == null || teacher.getEmployeeCode().isBlank()) {
            long nextNum = teacherRepository.count() + 101;
            String code = "FAC-" + nextNum;
            while (teacherRepository.existsByEmployeeCodeIgnoreCase(code)) {
                nextNum++;
                code = "FAC-" + nextNum;
            }
            teacher.setEmployeeCode(code);
        } else if (teacherRepository.existsByEmployeeCodeIgnoreCase(teacher.getEmployeeCode())) {
            throw new IllegalArgumentException("Employee code " + teacher.getEmployeeCode() + " already exists.");
        }
        if (teacher.getStatus() == null || teacher.getStatus().isBlank()) {
            teacher.setStatus("ACTIVE");
        }
        if (teacher.getHireDate() == null) {
            teacher.setHireDate(LocalDate.now());
        }
        return teacherRepository.save(teacher);
    }

    @PutMapping("/{id}")
    public Teacher update(@PathVariable Long id, @Valid @RequestBody Teacher updated) {
        Teacher existing = getById(id);
        if (!existing.getEmail().equalsIgnoreCase(updated.getEmail())
                && teacherRepository.existsByEmailIgnoreCase(updated.getEmail())) {
            throw new IllegalArgumentException("A teacher with email " + updated.getEmail() + " already exists.");
        }
        existing.setFullName(updated.getFullName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setDepartment(updated.getDepartment());
        existing.setSpecialization(updated.getSpecialization());
        if (updated.getStatus() != null && !updated.getStatus().isBlank()) {
            existing.setStatus(updated.getStatus());
        }
        return teacherRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void delete(@PathVariable Long id) {
        Teacher existing = getById(id);
        List<Course> courses = courseRepository.findByTeacherId(existing.getId());
        for (Course course : courses) {
            course.setTeacher(null);
            courseRepository.save(course);
        }
        teacherRepository.delete(existing);
    }
}
