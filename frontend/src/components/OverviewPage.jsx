import { Users, GraduationCap, BookOpen, CalendarCheck, ArrowRight } from 'lucide-react';

export default function OverviewPage({ summary, onNavigate }) {
  if (!summary) {
    return <div className="empty-state">Loading school overview...</div>;
  }

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Academic Overview</h1>
          <p className="page-subtitle">
            Live snapshot of Oakridge Academy students, faculty, courses, and attendance.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('attendance')}
          >
            <CalendarCheck size={16} />
            Mark Attendance
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('students')}
          >
            Manage Students
            <ArrowRight size={16} />
          </button>
        </div>
      </header>

      <section className="metrics-grid" aria-label="Key academic metrics">
        <div className="metric-card">
          <div className="metric-top">
            <span>Total Students</span>
            <span className="metric-icon"><GraduationCap size={18} /></span>
          </div>
          <div className="metric-value">{summary.totalStudents}</div>
          <div className="metric-hint">{summary.activeStudents} currently active</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span>Faculty Members</span>
            <span className="metric-icon"><Users size={18} /></span>
          </div>
          <div className="metric-value">{summary.totalTeachers}</div>
          <div className="metric-hint">{summary.activeTeachers} active teaching</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span>Active Courses</span>
            <span className="metric-icon"><BookOpen size={18} /></span>
          </div>
          <div className="metric-value">{summary.totalCourses}</div>
          <div className="metric-hint">{summary.totalEnrollments} total enrollments</div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span>Attendance Rate</span>
            <span className="metric-icon"><CalendarCheck size={18} /></span>
          </div>
          <div className="metric-value">{summary.attendanceRate}%</div>
          <div className="metric-hint">Across recorded sessions</div>
        </div>
      </section>

      <section className="two-col-grid">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Recent Enrollments</h2>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onNavigate('enrollments')}
            >
              View all
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(summary.recentEnrollments || []).map((enr) => (
                  <tr key={enr.id}>
                    <td>
                      <div className="cell-primary">{enr.student?.fullName}</div>
                      <div className="cell-sub">{enr.student?.studentCode}</div>
                    </td>
                    <td>
                      <div className="cell-primary">{enr.course?.title}</div>
                      <div className="cell-sub">{enr.course?.courseCode}</div>
                    </td>
                    <td>{enr.grade}</td>
                    <td>
                      <span
                        className={`pill ${
                          enr.status === 'ENROLLED'
                            ? 'pill-green'
                            : enr.status === 'COMPLETED'
                            ? 'pill-neutral'
                            : 'pill-red'
                        }`}
                      >
                        {enr.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Course Capacity</h2>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => onNavigate('courses')}
            >
              Catalog
            </button>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {(summary.courseCapacities || []).map((c) => {
              const pct = Math.min(100, Math.round((c.enrolled / c.maxCapacity) * 100));
              return (
                <div key={c.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
                    <span style={{ fontWeight: 600 }}>
                      <span className="code-tag" style={{ marginRight: 8 }}>{c.courseCode}</span>
                      {c.title}
                    </span>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                      {c.enrolled}/{c.maxCapacity}
                    </span>
                  </div>
                  <div className="capacity-track">
                    <div className="capacity-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="cell-sub">Instructor: {c.teacherName}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
