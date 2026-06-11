import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Card, Form, Button, Alert, Spinner, ButtonGroup, ToggleButton } from "react-bootstrap";
import { toast } from "react-toastify";
import api from "../api";

export default function CreateGroup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    courseId: "",
    privacy: "PUBLIC",
  });

  const [courses, setCourses] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    api.get("/user/courses").then(r => setCourses(r.data || [])).catch(() => {});
  }, []);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Group name is required.";
    if (!formData.description.trim()) newErrors.description = "Description is required.";
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }

    setSubmitting(true);
    setErrorMessage("");

    try {
      await api.post("/api/groups", {
        name: formData.name.trim(),
        description: formData.description.trim(),
        courseId: formData.courseId || null,
        privacy: formData.privacy,
      });
      toast.success("Group created successfully!");
      setFormData({ name: "", description: "", courseId: "", privacy: "PUBLIC" });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "Failed to create group.";
      setErrorMessage(typeof msg === "string" ? msg : "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7ff" }}>
      {/* Header */}
      <div className="bg-sg-gradient-lg text-white py-4">
        <Container>
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="fw-bold mb-0"><i className="bi bi-collection-fill me-2" />Study Group Finder</h3>
            <Button variant="light" className="rounded-pill fw-semibold" size="sm"
              onClick={() => navigate("/dashboard")}>
              <i className="bi bi-arrow-left me-1" />Back to Dashboard
            </Button>
          </div>
        </Container>
      </div>

      <Container className="py-4" style={{ maxWidth: 640 }}>
        <Card className="border-0 shadow-sm rounded-4 animate-in">
          <Card.Body className="p-4 p-md-5">
            <div className="text-center mb-4">
              <h4 className="fw-bold">Create a Study Group</h4>
              <p className="text-muted small">Fill in the details below to start a new group</p>
            </div>

            <Form onSubmit={handleSubmit} noValidate>
              {/* Group Name */}
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium small">Group Name <span className="text-danger">*</span></Form.Label>
                <Form.Control name="name" placeholder="e.g. DSA Cracker Squad" value={formData.name}
                  onChange={handleChange} isInvalid={!!errors.name} disabled={submitting} className="rounded-3" />
                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
              </Form.Group>

              {/* Description */}
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium small">Description <span className="text-danger">*</span></Form.Label>
                <Form.Control as="textarea" rows={4} name="description"
                  placeholder="What will this group study? What are your goals?"
                  value={formData.description} onChange={handleChange}
                  isInvalid={!!errors.description} disabled={submitting} className="rounded-3" />
                <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
              </Form.Group>

              {/* Course */}
              <Form.Group className="mb-3">
                <Form.Label className="fw-medium small">Course (optional)</Form.Label>
                <Form.Select name="courseId" value={formData.courseId} onChange={handleChange}
                  disabled={submitting} className="rounded-3">
                  <option value="">-- Select a course --</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.courseName || c.name}</option>)}
                </Form.Select>
              </Form.Group>

              {/* Privacy Toggle */}
              <Form.Group className="mb-4">
                <Form.Label className="fw-medium small d-block">Privacy</Form.Label>
                <ButtonGroup className="w-100">
                  <ToggleButton id="privacy-public" type="radio" name="privacy" value="PUBLIC"
                    checked={formData.privacy === "PUBLIC"} variant={formData.privacy === "PUBLIC" ? "primary" : "outline-secondary"}
                    className="rounded-start-pill py-2"
                    onChange={(e) => handleChange(e)} disabled={submitting}>
                    <i className="bi bi-globe2 me-1" />Public
                  </ToggleButton>
                  <ToggleButton id="privacy-private" type="radio" name="privacy" value="PRIVATE"
                    checked={formData.privacy === "PRIVATE"} variant={formData.privacy === "PRIVATE" ? "primary" : "outline-secondary"}
                    className="rounded-end-pill py-2"
                    onChange={(e) => handleChange(e)} disabled={submitting}>
                    <i className="bi bi-lock-fill me-1" />Private
                  </ToggleButton>
                </ButtonGroup>
                <Form.Text className="text-muted">
                  {formData.privacy === "PUBLIC"
                    ? <><i className="bi bi-globe2 me-1" />Anyone can discover and join this group</>
                    : <><i className="bi bi-lock-fill me-1" />Members must request to join this group</>}
                </Form.Text>
              </Form.Group>

              {/* Submit */}
              <Button type="submit" className="w-100 py-2 fw-semibold rounded-pill bg-sg-gradient border-0"
                size="lg" disabled={submitting}>
                {submitting ? <><Spinner animation="border" size="sm" className="me-2" />Creating…</> : "Create Group"}
              </Button>

              {errorMessage && <Alert variant="danger" className="mt-3 rounded-3">{errorMessage}</Alert>}
            </Form>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}
