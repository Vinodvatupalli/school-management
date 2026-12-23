package com.oakridge.school.repository;

import com.oakridge.school.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    boolean existsByCourseCodeIgnoreCase(String courseCode);
    List<Course> findByTeacherId(Long teacherId);
}
