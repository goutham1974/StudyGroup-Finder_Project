import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button, Badge, Spinner, Form, InputGroup, Alert } from "react-bootstrap";
import { toast } from "react-toastify";
import useAuth from "../context/useAuth";
import api from "../api";

function Courses() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState(null);
  const [allCourses, setAllCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const parts = token.split(".");
        const decoded = JSON.parse(atob(parts[1]));
        const email = decoded.sub;

        const userResponse = await api.get("/user/profile", { params: { email } });
        setUserId(userResponse.data.id);
        setEnrolledCourses(userResponse.data.enrolledCourses || []);

        const coursesResponse = await api.get("/user/courses");
        setAllCourses(coursesResponse.data);
        setError("");
      } catch (err) {
        setError("Failed to load courses");
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchData();
  }, [token]);

  const isEnrolled = (courseId) => enrolledCourses.some(c => c.id === courseId);

  const handleEnroll = async (courseId) => {
    try {
      const response = await api.post("/user/enroll", null, { params: { userId, courseId } });
      setEnrolledCourses(response.data.enrolledCourses);
      toast.success("Course enrolled successfully!");
    } catch (err) {
      toast.error("Failed to enroll course");
    }
  };

  const handleRemove = async (courseId) => {
    try {
      const response = await api.delete("/user/remove", { params: { userId, courseId } });
      setEnrolledCourses(response.data.enrolledCourses);
      toast.info("Course removed");
    } catch (err) {
      toast.error("Failed to remove course");
    }
  };

  const filteredCourses = allCourses.filter(course =>
    course.courseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.courseCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted">Loading courses...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7ff" }}>
      {/* Header */}
      <div className="bg-sg-gradient-lg text-white py-4">
        <Container>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h3 className="fw-bold mb-1"><i className="bi bi-book-fill me-2" />Course Management</h3>
              <p className="mb-0 opacity-75 small">Enroll in courses to find relevant study groups</p>
            </div>
            <Button variant="light" className="rounded-pill fw-semibold" onClick={() => navigate("/dashboard")}>
              <i className="bi bi-arrow-left me-1" />Back to Dashboard
            </Button>
          </div>
        </Container>
      </div>

      <Container className="py-4">
        {error && <Alert variant="danger" className="rounded-3">{error}</Alert>}

        {/* Enrolled Courses */}
        <Card className="border-0 shadow-sm rounded-4 mb-4 animate-in">
          <Card.Body className="p-4">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-bookmark-check-fill me-2 text-success" />
              My Enrolled Courses
              <Badge bg="primary" className="ms-2 rounded-pill">{enrolledCourses.length}</Badge>
            </h5>
            {enrolledCourses.length === 0 ? (
              <p className="text-muted mb-0">You haven&apos;t enrolled in any courses yet. Browse courses below to get started!</p>
            ) : (
              <div className="d-flex flex-wrap gap-2">
                {enrolledCourses.map((course) => (
                  <Badge key={course.id} bg="light" text="dark"
                    className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill border fs-6 fw-medium">
                    <span>{course.courseCode}</span>
                    <span className="text-muted">—</span>
                    <span>{course.courseName}</span>
                    <i className="bi bi-x-circle-fill text-danger ms-1" role="button"
                      onClick={() => handleRemove(course.id)} title="Remove" />
                  </Badge>
                ))}
              </div>
            )}
          </Card.Body>
        </Card>

        {/* Available Courses */}
        <div className="d-flex justify-content-between align-items-center mb-3 animate-in">
          <h5 className="fw-bold mb-0">
            <i className="bi bi-grid-3x3-gap-fill me-2 text-primary" />Available Courses
          </h5>
          <InputGroup style={{ maxWidth: 360 }}>
            <InputGroup.Text className="bg-white border-end-0"><i className="bi bi-search text-muted" /></InputGroup.Text>
            <Form.Control placeholder="Search by name or code..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} className="border-start-0" />
          </InputGroup>
        </div>

        {filteredCourses.length === 0 ? (
          <Card className="border-0 shadow-sm rounded-4 text-center py-5">
            <Card.Body>
              <i className="bi bi-search text-muted" style={{ fontSize: 48, opacity: 0.3 }} />
              <p className="text-muted mt-3">No courses found matching your search.</p>
            </Card.Body>
          </Card>
        ) : (
          <Row className="g-3">
            {filteredCourses.map((course, idx) => {
              const enrolled = isEnrolled(course.id);
              return (
                <Col sm={6} lg={4} key={course.id}>
                  <Card className={`border-0 shadow-sm rounded-4 h-100 card-hover animate-in ${enrolled ? "border-start border-success border-3" : ""}`}
                    style={{ animationDelay: `${idx * 0.03}s` }}>
                    <Card.Body className="d-flex flex-column">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <Badge bg={enrolled ? "success" : "primary"} className="rounded-pill px-3">
                          {course.courseCode}
                        </Badge>
                        {enrolled && (
                          <Badge bg="success" className="rounded-pill"><i className="bi bi-check-circle-fill me-1" />Enrolled</Badge>
                        )}
                      </div>
                      <h6 className="fw-bold mt-2">{course.courseName}</h6>
                      {course.description && (
                        <p className="text-muted small flex-grow-1" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {course.description}
                        </p>
                      )}
                      <Button
                        variant={enrolled ? "outline-danger" : "primary"}
                        size="sm"
                        className={`rounded-pill mt-auto w-100 ${!enrolled ? "bg-sg-gradient border-0" : ""}`}
                        onClick={() => enrolled ? handleRemove(course.id) : handleEnroll(course.id)}
                      >
                        {enrolled ? <><i className="bi bi-x-circle me-1" />Remove</> : <><i className="bi bi-plus-circle me-1" />Enroll</>}
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Container>
    </div>
  );
}

export default Courses;
