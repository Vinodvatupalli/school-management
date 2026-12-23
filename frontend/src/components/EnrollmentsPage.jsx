import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from './Modal';

const GRADE_OPTIONS = ['In Progress', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F'];
const STATUS_OPTIONS = ['ENROLLED', 'COMPLETED', 'DROPPED'];

export default function EnrollmentsPage({
  enrollments,
  students,
  courses,
  onCreate,
  onUpdate,
  onDelete,
}) {
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filtered = enrollments.filter(
    (e) => courseFilter === 'ALL' || String(e.course?.id) === courseFilter
  );

  const openModal = () => {
    setStudentId(students[0]?.id ? String(students[0].id) : '');
    setCourseId(courses[0]?.id ? String(courses[0].id) : '');
    setModalOpen(true);
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!studentId || !courseId) return;
    setSubmitting(true);
    try {
      await onCreate({
        studentId: Number(studentId),
        courseId: Number(courseId),
      });
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Enrollments & Grades</h1>
          <p className="page-subtitle">
            Enroll students into courses and record term grades and completion status.
          </p>
        </div>
        <button id="enroll-student-btn" type="button" className="btn btn-primary" onClick={openModal}>
          <Plus size={16} />
          Enroll Student
        </button>
      </header>

      <div className="toolbar">
        <select
          aria-label="Filter by course"
          className="select filter-select"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
        >
          <option value="ALL">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.courseCode} — {c.title}
            </option>
          ))}
        </select>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Enrolled Date</th>
                <th>Grade</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Remove</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No enrollments found for this selection.
                  </td>
                </tr>
              ) : (
                filtered.map((enr) => (
                  <tr key={enr.id}>
                    <td>
                      <div className="cell-primary">{enr.student?.fullName}</div>
                      <div className="cell-sub">{enr.student?.studentCode} · {enr.student?.gradeLevel}</div>
                    </td>
                    <td>
                      <div className="cell-primary">{enr.course?.title}</div>
                      <div className="cell-sub">{enr.course?.courseCode}</div>
                    </td>
                    <td>{enr.enrolledDate}</td>
                    <td>
                      <select
                        aria-label={`Grade for ${enr.student?.fullName}`}
                        className="select"
                        style={{ width: 130, padding: '6px 10px' }}
                        value={enr.grade || 'In Progress'}
                        onChange={(e) => onUpdate(enr.id, { grade: e.target.value })}
                      >
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Status for ${enr.student?.fullName}`}
                        className="select"
                        style={{ width: 135, padding: '6px 10px' }}
                        value={enr.status}
                        onChange={(e) => onUpdate(enr.id, { status: e.target.value })}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        onClick={() => onDelete(enr)}
                        title="Remove enrollment"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <Modal title="Enroll Student in Course" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleEnroll}>
            <div className="form-grid">
              <div className="form-field full">
                <label className="form-label">Select Student *</label>
                <select
                  required
                  className="select"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.studentCode} — {s.fullName} ({s.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field full">
                <label className="form-label">Select Course *</label>
                <select
                  required
                  className="select"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.courseCode} — {c.title} ({c.enrolledCount}/{c.maxCapacity} seats)
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Enrolling...' : 'Confirm Enrollment'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
