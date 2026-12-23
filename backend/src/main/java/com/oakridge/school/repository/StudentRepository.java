package com.oakridge.school.repository;

import com.oakridge.school.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByStudentCodeIgnoreCase(String studentCode);
    List<Student> findByGradeLevelIgnoreCase(String gradeLevel);
    long countByStatusIgnoreCase(String status);
}
