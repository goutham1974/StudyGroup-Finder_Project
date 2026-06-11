import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import useAuth from "../context/useAuth";
import api from "../api";

import { 
  CardModern, 
  ButtonModern, 
  IconBox,
  AlertInfo
} from "../components/UIComponents";

function LoginEnhanced() {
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
      navigate("/dashboard");
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Invalid email or password";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: "100vh", 
      background: "var(--gradient-primary-lg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem"
    }}>
      <Container>
        <Row className="justify-content-center">
          <Col lg={5} md={6} sm={12}>
            {/* Left Side - Info (Desktop Only) */}
            <div className="d-none d-lg-block pe-5 text-white mb-5">
              <div className="animate-in-left">
                <h1 className="display-5 fw-bold mb-3" style={{ letterSpacing: '-1px' }}>
                  Study Together
                </h1>
                <p className="fs-5 opacity-75 mb-4">
                  Connect with peers, share knowledge, and ace your courses together.
                </p>
                
                {/* Features */}
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex gap-3">
                    <IconBox icon="people-fill" variant="primary" />
                    <div>
                      <strong>Find Your Tribe</strong>
                      <p className="text-white-50 small mb-0">Connect with peers studying the same courses</p>
                    </div>
                  </div>
                  <div className="d-flex gap-3">
                    <IconBox icon="file-earmark-text" variant="success" />
                    <div>
                      <strong>Share Resources</strong>
                      <p className="text-white-50 small mb-0">Exchange notes, assignments, and study materials</p>
                    </div>
                  </div>
                  <div className="d-flex gap-3">
                    <IconBox icon="chat-dots" variant="warning" />
                    <div>
                      <strong>Collaborate Live</strong>
                      <p className="text-white-50 small mb-0">Real-time chat and group discussions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Login Card */}
            <CardModern className="card-elevated animate-in" style={{ borderRadius: 'var(--radius-xl)' }}>
              <div className="p-5">
                {/* Logo */}
                <div className="text-center mb-4">
                  <div 
                    className="d-inline-flex align-items-center justify-content-center rounded-circle bg-gradient-primary mb-3"
                    style={{ width: 56, height: 56 }}
                  >
                    <i className="bi bi-mortarboard-fill text-white fs-3" />
                  </div>
                  <h3 className="fw-bold mb-1">StudyGroup</h3>
                  <p className="text-muted small">Find your study tribe</p>
                </div>

                {/* Welcome Text */}
                <h5 className="fw-semibold text-center mb-4">Welcome Back</h5>

                {/* Error Alert */}
                {error && (
                  <AlertInfo 
                    variant="danger"
                    title="Login Failed"
                    icon="exclamation-triangle"
                    dismissible
                    onClose={() => setError("")}
                    className="mb-4"
                  >
                    {error}
                  </AlertInfo>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit}>
                  {/* Email Input */}
                  <div className="mb-3">
                    <label className="form-label fw-medium small">Email Address</label>
                    <div className="input-group">
                      <span className="input-group-text bg-white border-end-0">
                        <i className="bi bi-envelope text-muted" />
                      </span>
                      <input
                        type="email"
                        className="form-control form-control-modern border-start-0"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        required
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="mb-4">
                    <label className="form-label fw-medium small">Password</label>
                    <div className="input-group">
                      <span className="input-group-text bg-white border-end-0">
                        <i className="bi bi-lock text-muted" />
                      </span>
                      <input
                        type="password"
                        className="form-control form-control-modern border-start-0"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                        required
                      />
                    </div>
                  </div>

                  {/* Remember Me & Forgot Password */}
                  <div className="d-flex justify-content-between align-items-center mb-4 small">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="remember" />
                      <label className="form-check-label text-muted" htmlFor="remember">
                        Remember me
                      </label>
                    </div>
                    <Link to="/forgot-password" className="text-primary fw-medium text-decoration-none">
                      Forgot password?
                    </Link>
                  </div>

                  {/* Login Button */}
                  <div className="d-grid mb-4">
                    <ButtonModern 
                      variant="primary"
                      size="md"
                      isLoading={loading}
                      icon="box-arrow-in-right"
                      className="w-100"
                    >
                      {loading ? "Signing in..." : "Sign In"}
                    </ButtonModern>
                  </div>

                  {/* Demo Credentials */}
                  <div className="alert alert-light rounded-lg border mb-0" style={{ borderColor: 'var(--border-color)' }}>
                    <small className="text-muted">
                      <strong>Demo:</strong> gvgr@gmail.com / Gvgr@123
                    </small>
                  </div>
                </form>

                {/* Divider */}
                <div className="my-4 text-center">
                  <small className="text-muted">Don't have an account?</small>
                </div>

                {/* Register Button */}
                <div className="d-grid">
                  <Link 
                    to="/register"
                    className="btn btn-secondary-modern btn-modern w-100"
                  >
                    <i className="bi bi-person-plus me-2" />
                    Create Account
                  </Link>
                </div>
              </div>
            </CardModern>

            {/* Footer */}
            <p className="text-center text-white opacity-75 small mt-4 mb-0">
              © 2024 StudyGroup Finder. All rights reserved.
            </p>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default LoginEnhanced;
