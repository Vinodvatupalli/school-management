import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../api/client';

const STATUS_BUTTONS = ['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'];

export default function AttendancePage({ courses, enrollments, onSaved }) {
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!selectedCourseId && courses.length > 0) {
      setSelectedCourseId(String(courses[0].id));
    }
  }, [courses, selectedCourseId]);

  useEffect(() => {
    if (!selectedCourseId || !date) return;

    const enrolledStudents = enrollments
      .filter((e) => String(e.course?.id) === selectedCourseId && e.status === 'ENROLLED')
      .map((e) => e.student);

    const initialRows = enrolledStudents.map((stu) => ({
      student: stu,
      status: 'PRESENT',
      remarks: '',
    }));
    setRows(initialRows);

    setLoading(true);
    api
      .getAttendance({ courseId: selectedCourseId, date })
      .then((records) => {
        const recordMap = new Map((records || []).map((r) => [r.student.id, r]));
        setRows(
          enrolledStudents.map((stu) => {
            const existing = recordMap.get(stu.id);
            return {
              student: stu,
              status: existing?.status || 'PRESENT',
              remarks: existing?.remarks || '',
            };
          })
        );
      })
      .catch(() => {
        // Keep default PRESENT rows if attendance lookup fails
      })
      .finally(() => setLoading(false));
  }, [selectedCourseId, date, enrollments]);

  const updateRow = (studentId, patch) => {
    setRows((prev) =>
      prev.map((row) => (row.student.id === studentId ? { ...row, ...patch } : row))
    );
  };

  const handleSave = async () => {
    if (!selectedCourseId || rows.length === 0) return;
    setSaving(true);
    try {
      await api.saveBulkAttendance({
        courseId: Number(selectedCourseId),
        date,
        entries: rows.map((r) => ({
          studentId: r.student.id,
          status: r.status,
          remarks: r.remarks,
        })),
      });
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Daily Attendance</h1>
          <p className="page-subtitle">
            Select a course and session date to record or update student attendance.
          </p>
        </div>
        <button
          id="save-attendance-btn"
          type="button"
          className="btn btn-primary"
          disabled={saving || rows.length === 0}
          onClick={handleSave}
        >
          <Save size={16} />
          {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </header>

      <div className="toolbar">
        <select
          aria-label="Select course"
          className="select filter-select"
          style={{ minWidth: 260 }}
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
        >
          {courses.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.courseCode} — {c.title}
            </option>
          ))}
        </select>

        <input
          aria-label="Attendance date"
          type="date"
          className="input"
          style={{ width: 170 }}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Attendance Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="empty-state">Loading roster...</td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No active students are enrolled in this course yet.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.student.id}>
                    <td><span className="code-tag">{row.student.studentCode}</span></td>
                    <td>
                      <div className="cell-primary">{row.student.fullName}</div>
                      <div className="cell-sub">{row.student.gradeLevel}</div>
                    </td>
                    <td>
                      <div className="seg-group" role="group" aria-label={`Attendance for ${row.student.fullName}`}>
                        {STATUS_BUTTONS.map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`seg-btn ${row.status === st ? `active-${st}` : ''}`}
                            onClick={() => updateRow(row.student.id, { status: st })}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        className="input"
                        style={{ padding: '6px 10px', minWidth: 180 }}
                        placeholder="Optional note..."
                        value={row.remarks}
                        onChange={(e) => updateRow(row.student.id, { remarks: e.target.value })}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
