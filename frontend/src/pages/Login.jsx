import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Card, Form, Button, Alert, Spinner } from "react-bootstrap";
import useAuth from "../context/useAuth";
import api from "../api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      const token = response.data.token;
      login(token);
      setError("");
      navigate("/dashboard");
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Invalid email or password";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-bg">
      <Card className="auth-card border-0 shadow-lg">
        <Card.Body className="p-4 p-md-5">
          {/* Logo */}
          <div className="text-center mb-4">
            <div className="d-inline-flex align-items-center justify-content-center rounded-circle bg-sg-gradient mb-3"
              style={{ width: 56, height: 56 }}>
              <i className="bi bi-mortarboard-fill text-white fs-3" />
            </div>
            <h3 className="fw-bold mb-1">StudyGroup</h3>
            <p className="text-muted small">Find your study tribe</p>
          </div>

          <h5 className="fw-semibold text-center mb-4">Welcome Back</h5>

          {error && <Alert variant="danger" className="rounded-3 py-2">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label className="fw-medium small">Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                required
                size="lg"
                className="rounded-3"
              />
            </Form.Group>

            <Form.Group className="mb-4" controlId="password">
              <Form.Label className="fw-medium small">Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                required
                size="lg"
                className="rounded-3"
              />
            </Form.Group>

            <Button type="submit" className="w-100 py-2 fw-semibold rounded-3 bg-sg-gradient border-0"
              size="lg" disabled={loading}>
              {loading ? <><Spinner animation="border" size="sm" className="me-2" />Logging in...</> : "Login"}
            </Button>
          </Form>

          <p className="text-center mt-4 mb-0 text-muted small">
            No account? <Link to="/register" className="fw-semibold text-decoration-none">Create one here</Link>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}

export default Login;
