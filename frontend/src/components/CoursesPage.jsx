import { useState } from 'react';
import { Plus, Search, Pencil, Trash2, Clock, MapPin, User } from 'lucide-react';
import Modal from './Modal';

const DEPARTMENTS = ['Mathematics', 'Sciences', 'Humanities', 'Computer Science', 'Arts'];
const GRADES = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];

const emptyForm = {
  courseCode: '',
  title: '',
  description: '',
  department: 'Mathematics',
  gradeLevel: 'Grade 10',
  credits: 3,
  schedule: '',
  room: '',
  maxCapacity: 25,
  teacherId: '',
};

export default function CoursesPage({ courses, teachers, onSave, onDelete }) {
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const filtered = courses.filter((c) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.courseCode.toLowerCase().includes(q);
    const matchesDept = deptFilter === 'ALL' || c.department === deptFilter;
    return matchesQ && matchesDept;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditing(course);
    setForm({
      courseCode: course.courseCode || '',
      title: course.title || '',
      description: course.description || '',
      department: course.department || 'Mathematics',
      gradeLevel: course.gradeLevel || 'Grade 10',
      credits: course.credits || 3,
      schedule: course.schedule || '',
      room: course.room || '',
      maxCapacity: course.maxCapacity || 25,
      teacherId: course.teacher?.id ? String(course.teacher.id) : '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        credits: Number(form.credits),
        maxCapacity: Number(form.maxCapacity),
        teacherId: form.teacherId ? Number(form.teacherId) : null,
      };
      await onSave(payload, editing?.id);
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Course Catalog</h1>
          <p className="page-subtitle">
            Browse academic courses, assigned instructors, schedules, and seat capacity.
          </p>
        </div>
        <button id="add-course-btn" type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          Add Course
        </button>
      </header>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="input"
            placeholder="Search by course title or code..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by department"
          className="select filter-select"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="ALL">All Departments</option>
          {DEPARTMENTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="panel empty-state">No courses match your search criteria.</div>
      ) : (
        <div className="courses-grid">
          {filtered.map((c) => {
            const enrolled = c.enrolledCount || 0;
            const pct = Math.min(100, Math.round((enrolled / c.maxCapacity) * 100));
            return (
              <article key={c.id} className="course-card">
                <div className="course-card-head">
                  <div>
                    <span className="code-tag">{c.courseCode}</span>
                    <span className="pill pill-neutral" style={{ marginLeft: 8 }}>
                      {c.credits} Credits
                    </span>
                    <h2 className="course-title">{c.title}</h2>
                  </div>
                  <div className="actions-row">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => openEdit(c)}
                      title="Edit course"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-ghost"
                      onClick={() => onDelete(c)}
                      title="Delete course"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <p className="course-desc">
                  {c.description || 'No description provided.'}
                </p>

                <div className="course-meta">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <User size={14} />
                    <span>{c.teacher ? c.teacher.fullName : 'Unassigned Instructor'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Clock size={14} />
                    <span>{c.schedule || 'Schedule TBA'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <MapPin size={14} />
                    <span>{c.room || 'Room TBA'} · {c.gradeLevel || 'All Grades'}</span>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                    <span>Enrollment Capacity</span>
                    <strong>{enrolled} / {c.maxCapacity} seats</strong>
                  </div>
                  <div className="capacity-track">
                    <div className="capacity-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editing ? `Edit Course (${editing.courseCode})` : 'Create New Course'}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label">Course Code *</label>
                <input
                  required
                  className="input"
                  value={form.courseCode}
                  onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                  placeholder="e.g. PHYS-201"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Department *</label>
                <select
                  className="select"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="form-field full">
                <label className="form-label">Course Title *</label>
                <input
                  required
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Classical Mechanics"
                />
              </div>
              <div className="form-field full">
                <label className="form-label">Description</label>
                <textarea
                  rows={2}
                  className="textarea"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief syllabus overview..."
                />
              </div>
              <div className="form-field">
                <label className="form-label">Instructor</label>
                <select
                  className="select"
                  value={form.teacherId}
                  onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.department})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Grade Level</label>
                <select
                  className="select"
                  value={form.gradeLevel}
                  onChange={(e) => setForm({ ...form, gradeLevel: e.target.value })}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Schedule</label>
                <input
                  className="input"
                  value={form.schedule}
                  onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                  placeholder="Mon / Wed 10:00 - 11:30"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Room</label>
                <input
                  className="input"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  placeholder="Room 302"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Credits</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  className="input"
                  value={form.credits}
                  onChange={(e) => setForm({ ...form, credits: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Max Capacity</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  className="input"
                  value={form.maxCapacity}
                  onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Course'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
