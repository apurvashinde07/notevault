import { useState } from "react";
import "../css/UploadNotes.css";

// ✅ Updated department list with Data Science and AIML
const DEPTS = [
  "Computer Science",
  "Information Technology",
  "Data Science",
  "AIML",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics & Telecommunication",
  "Other",
];

function UploadNotes() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [form, setForm] = useState({
    subject: "", description: "", department: "", semester: "", unit: "",
    uploadedBy: user?.name || "",
  });
  const [file,     setFile]     = useState(null);
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState("");
  const [loading,  setLoading]  = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

  const validateFile = (f) => {
    if (!f) return;
    if (f.type !== "application/pdf") return setError("Only PDF files allowed.");
    if (f.size > 10 * 1024 * 1024)    return setError("Max file size is 10 MB.");
    setFile(f); setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.department || !form.semester)
      return setError("Subject, department and semester are required.");
    if (!file) return setError("Please select a PDF file.");

    setLoading(true); setSuccess(""); setError("");

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));

    // Send userId so delete works correctly
    const uid = user?._id || user?.id || "";
    if (uid) fd.append("userId", uid);

    fd.append("file", file);

    try {
      const res  = await fetch("http://localhost:5000/api/upload-notes", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setSuccess("🎉 Notes uploaded successfully!");
        setForm({ subject: "", description: "", department: "", semester: "", unit: "", uploadedBy: user?.name || "" });
        setFile(null);
      } else {
        setError(data.message || "Upload failed.");
      }
    } catch {
      setError("Cannot reach server. Make sure backend is running.");
    }
    setLoading(false);
  };

  return (
    <div className="upload-page">
      <div className="upload-header">
        <h1>📤 Upload Notes</h1>
        <p>Share your knowledge with fellow students</p>
      </div>

      <div className="upload-layout">
        <div className="upload-tips">
          <h3>📝 Guidelines</h3>
          <ul>
            <li>✅ PDF format only</li>
            <li>✅ Max file size: 10 MB</li>
            <li>✅ Select correct department & semester</li>
            <li>✅ Use clear subject name</li>
            <li>❌ No plagiarized content</li>
          </ul>
        </div>

        <div className="upload-form-card">
          {error   && <div className="f-error">⚠️ {error}</div>}
          {success && <div className="f-success">{success}</div>}

          <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-row">
              <div className="form-group">
                <label>Department <span className="req">*</span></label>
                <select name="department" value={form.department} onChange={handleChange} className="form-input">
                  <option value="">— Select —</option>
                  {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Semester <span className="req">*</span></label>
                <select name="semester" value={form.semester} onChange={handleChange} className="form-input">
                  <option value="">— Select —</option>
                  {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Subject Name <span className="req">*</span></label>
                <input type="text" name="subject" value={form.subject} onChange={handleChange}
                  placeholder="e.g., Data Structures" className="form-input" />
              </div>
              <div className="form-group">
                <label>Unit (optional)</label>
                <input type="text" name="unit" value={form.unit} onChange={handleChange}
                  placeholder="e.g., Unit 3" className="form-input" />
              </div>
            </div>

            <div className="form-group">
              <label>Your Name</label>
              <input type="text" name="uploadedBy" value={form.uploadedBy} onChange={handleChange}
                placeholder="Your name" className="form-input" />
            </div>

            <div className="form-group">
              <label>Description (optional)</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={3} placeholder="Briefly describe the content..."
                className="form-input form-textarea" />
            </div>

            <div className="form-group">
              <label>PDF File <span className="req">*</span></label>
              <div
                className={`drop-zone ${dragOver ? "drag-over" : ""} ${file ? "file-ok" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); validateFile(e.dataTransfer.files[0]); }}
                onClick={() => document.getElementById("pdfIn").click()}
              >
                {file ? (
                  <div className="file-prev">
                    <span>📄</span>
                    <div>
                      <p className="fp-name">{file.name}</p>
                      <p className="fp-size">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <button type="button" className="fp-remove"
                      onClick={(e) => { e.stopPropagation(); setFile(null); }}>✕</button>
                  </div>
                ) : (
                  <>
                    <div className="dz-icon">📂</div>
                    <p className="dz-text">Drag & drop PDF here</p>
                    <p className="dz-sub">or <span className="dz-link">click to browse</span></p>
                    <p className="dz-hint">PDF only · Max 10 MB</p>
                  </>
                )}
                <input type="file" id="pdfIn" accept=".pdf"
                  onChange={(e) => validateFile(e.target.files[0])} style={{ display: "none" }} />
              </div>
            </div>

            <button type="submit" className="upload-btn" disabled={loading}>
              {loading ? <span className="btn-spinner"></span> : "⬆️"}
              {loading ? "Uploading..." : "Upload Notes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default UploadNotes;