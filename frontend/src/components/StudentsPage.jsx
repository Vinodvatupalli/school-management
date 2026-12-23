import { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import Modal from './Modal';

const GRADES = ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
const STATUSES = ['ACTIVE', 'INACTIVE', 'GRADUATED'];

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  gradeLevel: 'Grade 10',
  section: 'A',
  dateOfBirth: '',
  guardianName: '',
  guardianPhone: '',
  address: '',
  status: 'ACTIVE',
};

export default function StudentsPage({ students, onSave, onDelete }) {
  const [query, setQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.studentCode.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    const matchesGrade = gradeFilter === 'ALL' || s.gradeLevel === gradeFilter;
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchesQ && matchesGrade && matchesStatus;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditing(student);
    setForm({
      fullName: student.fullName || '',
      email: student.email || '',
      phone: student.phone || '',
      gradeLevel: student.gradeLevel || 'Grade 10',
      section: student.section || 'A',
      dateOfBirth: student.dateOfBirth || '',
      guardianName: student.guardianName || '',
      guardianPhone: student.guardianPhone || '',
      address: student.address || '',
      status: student.status || 'ACTIVE',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        dateOfBirth: form.dateOfBirth || null,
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
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">
            Manage student admissions, grade assignments, and guardian contact records.
          </p>
        </div>
        <button id="add-student-btn" type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          Add Student
        </button>
      </header>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            id="student-search"
            type="text"
            className="input"
            placeholder="Search by name, ID, or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter by grade"
          className="select filter-select"
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
        >
          <option value="ALL">All Grades</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          className="select filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Grade / Sec</th>
                <th>Guardian</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No students match your current filters.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td><span className="code-tag">{s.studentCode}</span></td>
                    <td>
                      <div className="cell-primary">{s.fullName}</div>
                      <div className="cell-sub">{s.email}</div>
                    </td>
                    <td>
                      <div className="cell-primary">{s.gradeLevel}</div>
                      <div className="cell-sub">Section {s.section || 'A'}</div>
                    </td>
                    <td>
                      <div>{s.guardianName || '—'}</div>
                      <div className="cell-sub">{s.guardianPhone || s.phone || ''}</div>
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          s.status === 'ACTIVE'
                            ? 'pill-green'
                            : s.status === 'GRADUATED'
                            ? 'pill-neutral'
                            : 'pill-amber'
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => openEdit(s)}
                          title="Edit student"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          onClick={() => onDelete(s)}
                          title="Delete student"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <Modal
          title={editing ? `Edit Student (${editing.studentCode})` : 'Register New Student'}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field full">
                <label className="form-label">Full Name *</label>
                <input
                  required
                  className="input"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="e.g. Sophia Lin"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Email *</label>
                <input
                  required
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="sophia.lin@student.oakridge.edu"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Phone</label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1-555-0100"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Grade Level *</label>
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
                <label className="form-label">Section</label>
                <select
                  className="select"
                  value={form.section}
                  onChange={(e) => setForm({ ...form, section: e.target.value })}
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Date of Birth</label>
                <input
                  type="date"
                  className="input"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Status</label>
                <select
                  className="select"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Guardian Name</label>
                <input
                  className="input"
                  value={form.guardianName}
                  onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                  placeholder="Parent or guardian"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Guardian Phone</label>
                <input
                  className="input"
                  value={form.guardianPhone}
                  onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                  placeholder="+1-555-0900"
                />
              </div>
              <div className="form-field full">
                <label className="form-label">Address</label>
                <input
                  className="input"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street address"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Register Student'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
