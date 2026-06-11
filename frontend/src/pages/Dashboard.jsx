import { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button, Badge, Spinner, Navbar, Nav } from "react-bootstrap";
import api from "../api";
import NotificationBell from "../components/NotificationBell";

function Dashboard() {
  const { logout, token } = useAuth();
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState(null);
  const [myGroups, setMyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      try {
        const parts = token.split(".");
        const decoded = JSON.parse(atob(parts[1]));
        const email = decoded.sub;

        const [profileRes, groupsRes] = await Promise.all([
          api.get("/user/profile", { params: { email } }),
          api.get("/api/groups/my"),
        ]);

        setUserInfo(profileRes.data);
        setMyGroups(groupsRes.data || []);
        setError("");
      } catch (err) {
        setError("Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  const handleLogout = () => { logout(); navigate("/login"); };

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted">Loading your dashboard…</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7ff" }}>
      {/* ── Navbar ── */}
      <Navbar expand="lg" className="bg-sg-gradient-lg shadow-sm px-3 py-2" variant="dark" sticky="top">
        <Container fluid>
          <Navbar.Brand className="d-flex align-items-center gap-2 fw-bold text-white" role="button"
            onClick={() => navigate("/dashboard")}>
            <i className="bi bi-mortarboard-fill fs-4" />
            StudyGroup <span className="fw-normal opacity-75">Finder</span>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-nav" />
          <Navbar.Collapse id="main-nav">
            <Nav className="ms-auto align-items-center gap-2">
              <Button variant="outline-light" size="sm" className="rounded-pill px-3"
                onClick={() => navigate("/groups")}>
                <i className="bi bi-search me-1" /> Browse Groups
              </Button>
              <Button variant="outline-light" size="sm" className="rounded-pill px-3"
                onClick={() => navigate("/create-group")}>
                <i className="bi bi-plus-circle-fill me-1" /> Create Group
              </Button>
              <Button variant="outline-light" size="sm" className="rounded-pill px-3"
                onClick={() => navigate("/courses")}>
                <i className="bi bi-book-fill me-1" /> My Courses
              </Button>
              <NotificationBell />
              <Button variant="light" size="sm" className="rounded-pill px-3 fw-semibold"
                onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-1" /> Logout
              </Button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <Container className="py-4">
        <Row className="g-4">
          {/* ── Profile Sidebar ── */}
          <Col lg={4}>
            <Card className="border-0 shadow-sm rounded-4 overflow-hidden animate-in">
              <div className="bg-sg-gradient-lg" style={{ height: 100 }} />
              <Card.Body className="text-center" style={{ marginTop: -40 }}>
                <div className="avatar-circle avatar-lg bg-white text-primary mx-auto mb-3"
                  style={{ border: "4px solid #fff", boxShadow: "0 4px 15px rgba(99,102,241,.2)", background: "var(--sg-gradient)", color: "#fff" }}>
                  {userInfo?.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <h5 className="fw-bold mb-0">{userInfo?.name || "User"}</h5>
                <p className="text-muted small mb-1">{userInfo?.email}</p>
                {userInfo?.universityName && (
                  <p className="text-muted small"><i className="bi bi-building me-1" />{userInfo.universityName}</p>
                )}
                {userInfo?.bio && (
                  <p className="small text-secondary mt-2 px-2">{userInfo.bio}</p>
                )}
                <div className="d-grid gap-2 mt-3">
                  <Button variant="outline-primary" className="rounded-pill" size="sm"
                    onClick={() => navigate("/profile-edit")}>
                    <i className="bi bi-pencil-fill me-1" />Edit Profile
                  </Button>
                  <Button variant="outline-primary" className="rounded-pill" size="sm"
                    onClick={() => navigate("/courses")}>
                    <i className="bi bi-book-fill me-1" />Manage Courses
                  </Button>
                </div>
              </Card.Body>
            </Card>

            {/* Enrolled Courses */}
            {userInfo?.enrolledCourses && userInfo.enrolledCourses.length > 0 && (
              <Card className="border-0 shadow-sm rounded-4 mt-3 animate-in">
                <Card.Body>
                  <h6 className="fw-bold mb-3">
                    <i className="bi bi-journal-bookmark-fill me-2 text-primary" />
                    My Courses ({userInfo.enrolledCourses.length})
                  </h6>
                  <div className="d-flex flex-wrap gap-2">
                    {userInfo.enrolledCourses.map((course) => (
                      <Badge key={course.id} bg="light" text="primary"
                        className="fw-medium px-3 py-2 rounded-pill border border-primary-subtle">
                        {course.courseName}
                      </Badge>
                    ))}
                  </div>
                </Card.Body>
              </Card>
            )}
          </Col>

          {/* ── Main Content ── */}
          <Col lg={8}>
            <div className="d-flex justify-content-between align-items-center mb-3 animate-in">
              <div>
                <h4 className="fw-bold mb-0">My Study Groups</h4>
                <p className="text-muted small mb-0">Groups you have joined or created</p>
              </div>
              <div className="d-flex gap-2">
                <Button variant="primary" className="rounded-pill bg-sg-gradient border-0" size="sm"
                  onClick={() => navigate("/groups")}>
                  <i className="bi bi-search me-1" />Browse All
                </Button>
                <Button variant="primary" className="rounded-pill bg-sg-gradient border-0" size="sm"
                  onClick={() => navigate("/create-group")}>
                  <i className="bi bi-plus-circle-fill me-1" />Create
                </Button>
              </div>
            </div>

            {error && <div className="alert alert-danger rounded-3">{error}</div>}

            {myGroups.length === 0 && !error && (
              <Card className="border-0 shadow-sm rounded-4 text-center py-5 animate-in">
                <Card.Body>
                  <i className="bi bi-collection text-muted" style={{ fontSize: 56, opacity: 0.3 }} />
                  <p className="fw-semibold text-muted mt-3 mb-3">No groups joined yet</p>
                  <Button variant="primary" className="rounded-pill bg-sg-gradient border-0"
                    onClick={() => navigate("/groups")}>
                    <i className="bi bi-search me-1" />Browse Groups
                  </Button>
                </Card.Body>
              </Card>
            )}

            <Row className="g-3">
              {myGroups.map((group, idx) => (
                <Col md={6} key={group.id}>
                  <Card className="border-0 shadow-sm rounded-4 h-100 card-hover animate-in"
                    role="button" onClick={() => navigate(`/groups/${group.id}`)}
                    style={{ animationDelay: `${idx * 0.05}s` }}>
                    <Card.Body>
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <div className="avatar-circle bg-sg-gradient">
                          {group.name?.charAt(0)?.toUpperCase() || "G"}
                        </div>
                        <div className="flex-grow-1 min-w-0">
                          <h6 className="fw-bold mb-0 text-truncate">{group.name}</h6>
                          <small className="text-muted">
                            <i className="bi bi-people-fill me-1" />{group.memberCount || 0} members
                          </small>
                        </div>
                        {group.isCreator && (
                          <Badge bg="warning" text="dark" className="rounded-pill">
                            <i className="bi bi-shield-check me-1" />Admin
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted small mb-3" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {group.description}
                      </p>
                      <Button variant="outline-primary" size="sm" className="rounded-pill w-100"
                        onClick={(e) => { e.stopPropagation(); navigate(`/groups/${group.id}`); }}>
                        Open Group <i className="bi bi-arrow-right ms-1" />
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default Dashboard;
