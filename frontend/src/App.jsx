import { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  ClipboardList,
  CalendarCheck,
  School,
  X,
} from 'lucide-react';
import { api } from './api/client';
import OverviewPage from './components/OverviewPage';
import StudentsPage from './components/StudentsPage';
import TeachersPage from './components/TeachersPage';
import CoursesPage from './components/CoursesPage';
import EnrollmentsPage from './components/EnrollmentsPage';
import AttendancePage from './components/AttendancePage';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'teachers', label: 'Faculty', icon: Users },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'enrollments', label: 'Enrollments & Grades', icon: ClipboardList },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [banner, setBanner] = useState(null);

  const showBanner = (type, message) => {
    setBanner({ type, message });
    setTimeout(() => {
      setBanner((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  };

  const loadAll = useCallback(async () => {
    try {
      const [sumData, stuData, teaData, crsData, enrData] = await Promise.all([
        api.getDashboardSummary(),
        api.getStudents(),
        api.getTeachers(),
        api.getCourses(),
        api.getEnrollments(),
      ]);
      setSummary(sumData);
      setStudents(stuData);
      setTeachers(teaData);
      setCourses(crsData);
      setEnrollments(enrData);
    } catch (err) {
      showBanner('error', err.message || 'Unable to connect to the Java backend API.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveStudent = async (payload, id) => {
    try {
      if (id) {
        await api.updateStudent(id, payload);
        showBanner('success', 'Student record updated.');
      } else {
        await api.createStudent(payload);
        showBanner('success', 'New student registered.');
      }
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
      throw err;
    }
  };

  const handleDeleteStudent = async (student) => {
    if (!window.confirm(`Remove student ${student.fullName} (${student.studentCode})?`)) return;
    try {
      await api.deleteStudent(student.id);
      showBanner('success', 'Student removed.');
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleSaveTeacher = async (payload, id) => {
    try {
      if (id) {
        await api.updateTeacher(id, payload);
        showBanner('success', 'Faculty record updated.');
      } else {
        await api.createTeacher(payload);
        showBanner('success', 'Faculty member added.');
      }
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
      throw err;
    }
  };

  const handleDeleteTeacher = async (teacher) => {
    if (!window.confirm(`Remove faculty member ${teacher.fullName}?`)) return;
    try {
      await api.deleteTeacher(teacher.id);
      showBanner('success', 'Faculty member removed.');
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleSaveCourse = async (payload, id) => {
    try {
      if (id) {
        await api.updateCourse(id, payload);
        showBanner('success', 'Course updated.');
      } else {
        await api.createCourse(payload);
        showBanner('success', 'Course created.');
      }
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
      throw err;
    }
  };

  const handleDeleteCourse = async (course) => {
    if (!window.confirm(`Delete course ${course.courseCode} — ${course.title}?`)) return;
    try {
      await api.deleteCourse(course.id);
      showBanner('success', 'Course deleted.');
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleCreateEnrollment = async (payload) => {
    try {
      await api.createEnrollment(payload);
      showBanner('success', 'Student enrolled in course.');
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
      throw err;
    }
  };

  const handleUpdateEnrollment = async (id, payload) => {
    try {
      await api.updateEnrollment(id, payload);
      showBanner('success', 'Enrollment updated.');
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleDeleteEnrollment = async (enr) => {
    if (!window.confirm(`Unenroll ${enr.student?.fullName} from ${enr.course?.courseCode}?`)) return;
    try {
      await api.deleteEnrollment(enr.id);
      showBanner('success', 'Enrollment removed.');
      await loadAll();
    } catch (err) {
      showBanner('error', err.message);
    }
  };

  const handleAttendanceSaved = async () => {
    showBanner('success', 'Attendance saved for session.');
    await loadAll();
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <School size={20} />
          </div>
          <div>
            <div className="brand-title">Oakridge Academy</div>
            <div className="brand-sub">School Management</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                type="button"
                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          Academic Year 2026–2027<br />
          Spring Boot + React
        </div>
      </aside>

      <main className="main-area">
        {banner && (
          <div className={`alert-banner ${banner.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            <span>{banner.message}</span>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {activeTab === 'overview' && (
          <OverviewPage summary={summary} onNavigate={setActiveTab} />
        )}
        {activeTab === 'students' && (
          <StudentsPage
            students={students}
            onSave={handleSaveStudent}
            onDelete={handleDeleteStudent}
          />
        )}
        {activeTab === 'teachers' && (
          <TeachersPage
            teachers={teachers}
            onSave={handleSaveTeacher}
            onDelete={handleDeleteTeacher}
          />
        )}
        {activeTab === 'courses' && (
          <CoursesPage
            courses={courses}
            teachers={teachers}
            onSave={handleSaveCourse}
            onDelete={handleDeleteCourse}
          />
        )}
        {activeTab === 'enrollments' && (
          <EnrollmentsPage
            enrollments={enrollments}
            students={students}
            courses={courses}
            onCreate={handleCreateEnrollment}
            onUpdate={handleUpdateEnrollment}
            onDelete={handleDeleteEnrollment}
          />
        )}
        {activeTab === 'attendance' && (
          <AttendancePage
            courses={courses}
            enrollments={enrollments}
            onSaved={handleAttendanceSaved}
          />
        )}
      </main>
    </div>
  );
}
