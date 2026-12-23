import { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import Modal from './Modal';

const DEPARTMENTS = ['Mathematics', 'Sciences', 'Humanities', 'Computer Science', 'Arts'];
const STATUSES = ['ACTIVE', 'ON_LEAVE'];

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  department: 'Mathematics',
  specialization: '',
  status: 'ACTIVE',
};

export default function TeachersPage({ teachers, onSave, onDelete }) {
  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const filtered = teachers.filter((t) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      t.fullName.toLowerCase().includes(q) ||
      t.employeeCode.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q);
    const matchesDept = deptFilter === 'ALL' || t.department === deptFilter;
    return matchesQ && matchesDept;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditing(teacher);
    setForm({
      fullName: teacher.fullName || '',
      email: teacher.email || '',
      phone: teacher.phone || '',
      department: teacher.department || 'Mathematics',
      specialization: teacher.specialization || '',
      status: teacher.status || 'ACTIVE',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSave(form, editing?.id);
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Faculty & Teachers</h1>
          <p className="page-subtitle">
            Manage teaching staff, academic departments, and specializations.
          </p>
        </div>
        <button id="add-teacher-btn" type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} />
          Add Teacher
        </button>
      </header>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            className="input"
            placeholder="Search faculty by name, ID, or email..."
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

      <div className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Faculty Member</th>
                <th>Department</th>
                <th>Specialization</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No faculty members match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id}>
                    <td><span className="code-tag">{t.employeeCode}</span></td>
                    <td>
                      <div className="cell-primary">{t.fullName}</div>
                      <div className="cell-sub">{t.email} · {t.phone || 'No phone'}</div>
                    </td>
                    <td>{t.department}</td>
                    <td>{t.specialization || '—'}</td>
                    <td>
                      <span className={`pill ${t.status === 'ACTIVE' ? 'pill-green' : 'pill-amber'}`}>
                        {t.status === 'ON_LEAVE' ? 'ON LEAVE' : t.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => openEdit(t)}
                          title="Edit teacher"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger-ghost"
                          onClick={() => onDelete(t)}
                          title="Delete teacher"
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
          title={editing ? `Edit Faculty (${editing.employeeCode})` : 'Add Faculty Member'}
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
                  placeholder="e.g. Dr. Alan Grant"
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
                  placeholder="a.grant@oakridge.edu"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Phone</label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1-555-0155"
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
              <div className="form-field full">
                <label className="form-label">Specialization</label>
                <input
                  className="input"
                  value={form.specialization}
                  onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                  placeholder="e.g. Applied Physics & Mechanics"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Add Faculty'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
