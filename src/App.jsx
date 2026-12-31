import { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "codomax_students_v1";

function loadInitialStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [students, setStudents] = useState(loadInitialStudents);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors in restricted environments.
    }
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      student.name.toLowerCase().includes(query)
    );
  }, [students, searchQuery]);

  const uniqueClasses = useMemo(() => {
    return new Set(students.map((s) => s.studentClass.trim().toLowerCase())).size;
  }, [students]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedClass = studentClass.trim();

    if (!trimmedName || !trimmedEmail || !trimmedClass) {
      setError("Please fill in name, email, and class.");
      setSuccess("");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      setSuccess("");
      return;
    }

    const duplicate = students.some((s) => s.email === trimmedEmail);
    if (duplicate) {
      setError("A student with this email is already listed.");
      setSuccess("");
      return;
    }

    const newStudent = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: trimmedName,
      email: trimmedEmail,
      studentClass: trimmedClass,
      addedAt: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setStudents((prev) => [newStudent, ...prev]);
    setName("");
    setEmail("");
    setStudentClass("");
    setError("");
    setSuccess(`Added ${trimmedName} to ${trimmedClass}.`);
  }

  function handleDelete(id) {
    setStudents((prev) => prev.filter((student) => student.id !== id));
    setSuccess("");
  }

  return (
    <div className="page">
      <header className="top-bar">
        <div className="container top-bar-inner">
          <div>
            <p className="eyebrow">Module 3 &middot; React Application</p>
            <h1>Student Management App</h1>
          </div>
          <div className="stats-row" aria-label="Directory summary">
            <div className="stat-pill">
              <span className="stat-value">{students.length}</span>
              <span className="stat-label">Students</span>
            </div>
            <div className="stat-pill">
              <span className="stat-value">{uniqueClasses}</span>
              <span className="stat-label">Classes</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container layout">
        {/* Add Student Form */}
        <section className="panel" aria-labelledby="form-heading">
          <h2 id="form-heading">Add Student</h2>
          <p className="panel-subtitle">
            Enter student details below. Records appear immediately in the directory.
          </p>

          <form onSubmit={handleSubmit} className="student-form" noValidate>
            <div className="field">
              <label htmlFor="student-name">Full Name</label>
              <input
                id="student-name"
                type="text"
                placeholder="e.g., Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="student-email">Email Address</label>
              <input
                id="student-email"
                type="email"
                placeholder="e.g., priya@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="student-class">Class / Department</label>
              <input
                id="student-class"
                type="text"
                placeholder="e.g., B.E. CSE - Year 3"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="message message-error" role="alert">
                {error}
              </p>
            )}
            {success && (
              <p className="message message-success" role="status">
                {success}
              </p>
            )}

            <button type="submit" className="btn-primary">
              Submit Student
            </button>
          </form>
        </section>

        {/* Student Directory & Search */}
        <section className="panel" aria-labelledby="list-heading">
          <div className="list-header">
            <div>
              <h2 id="list-heading">Student Directory</h2>
              <p className="panel-subtitle">
                Showing {filteredStudents.length} of {students.length} records
              </p>
            </div>
            <div className="search-wrap">
              <label htmlFor="search-students" className="sr-only">
                Search students by name
              </label>
              <input
                id="search-students"
                type="search"
                placeholder="Search by student name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">
                {students.length === 0
                  ? "No students added yet"
                  : "No matching students found"}
              </p>
              <p className="empty-copy">
                {students.length === 0
                  ? "Use the form on the left to add your first student."
                  : `No student name matches "${searchQuery.trim()}".`}
              </p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Class</th>
                    <th>Added</th>
                    <th className="col-action">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td data-label="Name" className="cell-name">
                        <span className="avatar" aria-hidden="true">
                          {student.name.charAt(0).toUpperCase()}
                        </span>
                        {student.name}
                      </td>
                      <td data-label="Email">{student.email}</td>
                      <td data-label="Class">
                        <span className="class-chip">{student.studentClass}</span>
                      </td>
                      <td data-label="Added" className="cell-muted">
                        {student.addedAt}
                      </td>
                      <td data-label="Action" className="col-action">
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => handleDelete(student.id)}
                          aria-label={`Remove ${student.name}`}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
