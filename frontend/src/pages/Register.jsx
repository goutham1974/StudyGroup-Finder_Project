import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, Form, Button, Alert, Spinner, Row, Col } from "react-bootstrap";
import { toast } from "react-toastify";
import api from "../api";

function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    universityName: "",
    universityPassingYear: "",
  });


  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password) {
      setError("Name, email, and password are required");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...userData } = form;
      await api.post("/auth/register", userData);
      setError("");
      toast.success("Registration successful! Please log in.");
      navigate("/login");
    } catch (error) {
      const errorMsg = error.response?.data?.error || "Registration failed. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <Card className="auth-card border-0 shadow-lg" style={{ maxWidth: 500 }}>
        <Card.Body className="p-4 p-md-5">
          {/* Logo */}
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-sg-gradient mb-3"
              style={{ width: 56, height: 56 }}>
              <i className="bi bi-mortarboard-fill text-white fs-3" />
            </div>
            <h3 className="fw-bold mb-1">StudyGroup</h3>
            <p className="text-muted small">Join your study community</p>
          </div>

          <h5 className="fw-semibold text-center mb-4">Create Account</h5>

          {error && <Alert variant="danger" className="rounded-3 py-2">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="name">
              <Form.Label className="fw-medium small">Full Name *</Form.Label>
              <Form.Control type="text" name="name" placeholder="Enter your full name"
                value={form.name} onChange={handleChange} required className="rounded-3" />
            </Form.Group>

            <Form.Group className="mb-3" controlId="email">
              <Form.Label className="fw-medium small">Email *</Form.Label>
              <Form.Control type="email" name="email" placeholder="Enter your email"
                value={form.email} onChange={handleChange} required className="rounded-3" />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="password">
                  <Form.Label className="fw-medium small">Password *</Form.Label>
                  <Form.Control type="password" name="password" placeholder="At least 6 characters"
                    value={form.password} onChange={handleChange} required className="rounded-3" />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="confirmPassword">
                  <Form.Label className="fw-medium small">Confirm Password *</Form.Label>
                  <Form.Control type="password" name="confirmPassword" placeholder="Confirm password"
                    value={form.confirmPassword} onChange={handleChange} required className="rounded-3" />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={7}>
                <Form.Group className="mb-3" controlId="university">
                  <Form.Label className="fw-medium small">University</Form.Label>
                  <Form.Control type="text" name="universityName" placeholder="Your university"
                    value={form.universityName} onChange={handleChange} className="rounded-3" />
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group className="mb-3" controlId="passingYear">
                  <Form.Label className="fw-medium small">Passing Year</Form.Label>
                  <Form.Control type="number" name="universityPassingYear" placeholder="e.g., 2024"
                    value={form.universityPassingYear} onChange={handleChange} className="rounded-3" />
                </Form.Group>
              </Col>
            </Row>

            <Button type="submit" className="w-100 py-2 fw-semibold rounded-3 bg-sg-gradient border-0 mt-2"
              size="lg" disabled={loading}>
              {loading ? <><Spinner animation="border" size="sm" className="me-2" />Registering...</> : "Register"}
            </Button>
          </Form>

          <p className="text-center mt-4 mb-0 text-muted small">
            Already have an account? <Link to="/login" className="fw-semibold text-decoration-none">Log in here</Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}

export default Register;
