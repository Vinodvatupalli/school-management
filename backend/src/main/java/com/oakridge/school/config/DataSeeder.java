package com.oakridge.school.config;

import com.oakridge.school.model.*;
import com.oakridge.school.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final AttendanceRecordRepository attendanceRepository;

    public DataSeeder(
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

    @Override
    public void run(String... args) {
        if (studentRepository.count() > 0) {
            return;
        }

        Teacher t1 = createTeacher("FAC-101", "Dr. Eleanor Vance", "e.vance@oakridge.edu", "+1-555-0142", "Mathematics", "Applied Calculus & Linear Algebra", "ACTIVE", LocalDate.of(2019, 8, 15));
        Teacher t2 = createTeacher("FAC-102", "Prof. Marcus Thorne", "m.thorne@oakridge.edu", "+1-555-0188", "Sciences", "Organic Chemistry & Lab Methods", "ACTIVE", LocalDate.of(2020, 9, 1));
        Teacher t3 = createTeacher("FAC-103", "Clara Lindqvist", "c.lindqvist@oakridge.edu", "+1-555-0193", "Humanities", "World Literature & Rhetoric", "ACTIVE", LocalDate.of(2021, 1, 10));
        Teacher t4 = createTeacher("FAC-104", "David Okafor", "d.okafor@oakridge.edu", "+1-555-0127", "Computer Science", "Algorithms & Systems Design", "ACTIVE", LocalDate.of(2022, 8, 20));
        Teacher t5 = createTeacher("FAC-105", "Mei-Ling Chen", "m.chen@oakridge.edu", "+1-555-0164", "Arts", "Studio Art & Digital Media", "ON_LEAVE", LocalDate.of(2018, 8, 12));

        teacherRepository.saveAll(List.of(t1, t2, t3, t4, t5));

        Course c1 = createCourse("MATH-301", "AP Calculus AB", "Differential and integral calculus with real-world modeling applications.", "Mathematics", "Grade 11", 4, "Mon / Wed 09:00 - 10:30", "Room 204", 28, t1);
        Course c2 = createCourse("SCI-205", "Honors Chemistry", "Atomic structure, chemical bonding, thermodynamics, and laboratory analysis.", "Sciences", "Grade 10", 4, "Tue / Thu 10:45 - 12:15", "Lab 102", 24, t2);
        Course c3 = createCourse("HUM-110", "World Literature", "Comparative study of classic and contemporary global fiction and essays.", "Humanities", "Grade 10", 3, "Mon / Wed 13:00 - 14:15", "Room 118", 30, t3);
        Course c4 = createCourse("CS-401", "Data Structures & Java", "Object-oriented design, recursion, trees, graphs, and algorithmic analysis.", "Computer Science", "Grade 12", 4, "Tue / Thu 14:30 - 16:00", "Comp Lab A", 22, t4);
        Course c5 = createCourse("ART-105", "Visual Design Studio", "Foundations of typography, color theory, and digital composition.", "Arts", "Grade 9", 2, "Fri 09:30 - 11:30", "Studio 3B", 20, t5);

        courseRepository.saveAll(List.of(c1, c2, c3, c4, c5));

        Student s1 = createStudent("STU-1001", "Aarav Sharma", "aarav.sharma@student.oakridge.edu", "+1-555-1001", "Grade 12", "A", LocalDate.of(2009, 3, 14), "Rajesh Sharma", "+1-555-9001", "42 Maple Grove Ave", "ACTIVE");
        Student s2 = createStudent("STU-1002", "Sofia Martinez", "sofia.martinez@student.oakridge.edu", "+1-555-1002", "Grade 11", "A", LocalDate.of(2010, 7, 22), "Elena Martinez", "+1-555-9002", "18 Cedar Lane", "ACTIVE");
        Student s3 = createStudent("STU-1003", "Liam O'Connor", "liam.oconnor@student.oakridge.edu", "+1-555-1003", "Grade 10", "B", LocalDate.of(2011, 1, 9), "Patrick O'Connor", "+1-555-9003", "709 Birch Street", "ACTIVE");
        Student s4 = createStudent("STU-1004", "Maya Patel", "maya.patel@student.oakridge.edu", "+1-555-1004", "Grade 12", "A", LocalDate.of(2009, 11, 30), "Priya Patel", "+1-555-9004", "305 Oakwood Dr", "ACTIVE");
        Student s5 = createStudent("STU-1005", "Noah Kim", "noah.kim@student.oakridge.edu", "+1-555-1005", "Grade 10", "A", LocalDate.of(2011, 5, 18), "Min-jun Kim", "+1-555-9005", "88 Pinecrest Rd", "ACTIVE");
        Student s6 = createStudent("STU-1006", "Zoe Williams", "zoe.williams@student.oakridge.edu", "+1-555-1006", "Grade 11", "B", LocalDate.of(2010, 9, 4), "Hannah Williams", "+1-555-9006", "14 Elm Court", "ACTIVE");
        Student s7 = createStudent("STU-1007", "Ethan Brooks", "ethan.brooks@student.oakridge.edu", "+1-555-1007", "Grade 9", "A", LocalDate.of(2012, 2, 27), "Laura Brooks", "+1-555-9007", "512 Sycamore Way", "ACTIVE");
        Student s8 = createStudent("STU-1008", "Amara Nwosu", "amara.nwosu@student.oakridge.edu", "+1-555-1008", "Grade 12", "B", LocalDate.of(2008, 12, 11), "Chidi Nwosu", "+1-555-9008", "229 Willow Blvd", "GRADUATED");

        studentRepository.saveAll(List.of(s1, s2, s3, s4, s5, s6, s7, s8));

        Enrollment e1 = createEnrollment(s1, c4, "A", "ENROLLED");
        Enrollment e2 = createEnrollment(s4, c4, "A-", "ENROLLED");
        Enrollment e3 = createEnrollment(s1, c1, "B+", "ENROLLED");
        Enrollment e4 = createEnrollment(s2, c1, "A", "ENROLLED");
        Enrollment e5 = createEnrollment(s6, c1, "B", "ENROLLED");
        Enrollment e6 = createEnrollment(s3, c2, "A-", "ENROLLED");
        Enrollment e7 = createEnrollment(s5, c2, "B+", "ENROLLED");
        Enrollment e8 = createEnrollment(s3, c3, "A", "ENROLLED");
        Enrollment e9 = createEnrollment(s5, c3, "A", "ENROLLED");
        Enrollment e10 = createEnrollment(s7, c5, "In Progress", "ENROLLED");
        Enrollment e11 = createEnrollment(s8, c4, "A", "COMPLETED");

        enrollmentRepository.saveAll(List.of(e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11));

        LocalDate today = LocalDate.now();
        attendanceRepository.saveAll(List.of(
                createAttendance(s1, c4, today, "PRESENT", "On time"),
                createAttendance(s4, c4, today, "PRESENT", "Lab exercise completed"),
                createAttendance(s1, c1, today, "PRESENT", ""),
                createAttendance(s2, c1, today, "LATE", "Arrived 5 mins late"),
                createAttendance(s6, c1, today, "PRESENT", ""),
                createAttendance(s3, c2, today.minusDays(1), "PRESENT", ""),
                createAttendance(s5, c2, today.minusDays(1), "ABSENT", "Parent notified")
        ));
    }

    private Teacher createTeacher(String code, String name, String email, String phone, String dept, String spec, String status, LocalDate hireDate) {
        Teacher t = new Teacher();
        t.setEmployeeCode(code);
        t.setFullName(name);
        t.setEmail(email);
        t.setPhone(phone);
        t.setDepartment(dept);
        t.setSpecialization(spec);
        t.setStatus(status);
        t.setHireDate(hireDate);
        return t;
    }

    private Course createCourse(String code, String title, String desc, String dept, String grade, int credits, String schedule, String room, int maxCap, Teacher teacher) {
        Course c = new Course();
        c.setCourseCode(code);
        c.setTitle(title);
        c.setDescription(desc);
        c.setDepartment(dept);
        c.setGradeLevel(grade);
        c.setCredits(credits);
        c.setSchedule(schedule);
        c.setRoom(room);
        c.setMaxCapacity(maxCap);
        c.setTeacher(teacher);
        return c;
    }

    private Student createStudent(String code, String name, String email, String phone, String grade, String section, LocalDate dob, String guardian, String guardianPhone, String address, String status) {
        Student s = new Student();
        s.setStudentCode(code);
        s.setFullName(name);
        s.setEmail(email);
        s.setPhone(phone);
        s.setGradeLevel(grade);
        s.setSection(section);
        s.setDateOfBirth(dob);
        s.setGuardianName(guardian);
        s.setGuardianPhone(guardianPhone);
        s.setAddress(address);
        s.setStatus(status);
        s.setEnrollmentDate(LocalDate.now().minusMonths(4));
        return s;
    }

    private Enrollment createEnrollment(Student s, Course c, String grade, String status) {
        Enrollment e = new Enrollment();
        e.setStudent(s);
        e.setCourse(c);
        e.setGrade(grade);
        e.setStatus(status);
        e.setEnrolledDate(LocalDate.now().minusMonths(2));
        return e;
    }

    private AttendanceRecord createAttendance(Student s, Course c, LocalDate date, String status, String remarks) {
        AttendanceRecord r = new AttendanceRecord();
        r.setStudent(s);
        r.setCourse(c);
        r.setAttendanceDate(date);
        r.setStatus(status);
        r.setRemarks(remarks);
        return r;
    }
}
