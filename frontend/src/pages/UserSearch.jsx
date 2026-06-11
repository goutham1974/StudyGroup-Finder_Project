import { useState, useEffect } from "react";
import { Container, Card, Form, Row, Col, Spinner, Button } from "react-bootstrap";
import api from "../api";

function UserSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState("all");

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      let response;
      if (searchType === "all") {
        response = await api.get("/user/search", { params: { query } });
      } else if (searchType === "university") {
        response = await api.get(`/user/university/${query}`);
      } else if (searchType === "similar") {
        response = await api.get("/user/similar");
      }
      setResults(response.data);
    } catch (err) {
      console.error("Search failed:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delaySearch = setTimeout(() => {
      handleSearch(searchQuery);
    }, 300);

    return () => clearTimeout(delaySearch);
  }, [searchQuery, searchType]);

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7ff", paddingTop: "2rem" }}>
      <Container>
        {/* Header */}
        <div className="mb-4">
          <h4 className="fw-bold text-dark">Find Study Partners</h4>
          <p className="text-muted">Discover and connect with students in your courses</p>
        </div>

        {/* Search Box */}
        <Card className="border-0 shadow-sm rounded-4 mb-4">
          <Card.Body className="p-4">
            <Row className="align-items-end g-3">
              <Col md={8}>
                <Form.Group>
                  <Form.Label className="fw-medium">Search Users</Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Search by name, email, or university..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="rounded-3"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label className="fw-medium">Search Type</Form.Label>
                  <Form.Select 
                    value={searchType} 
                    onChange={(e) => setSearchType(e.target.value)}
                    className="rounded-3"
                  >
                    <option value="all">All Users</option>
                    <option value="university">By University</option>
                    <option value="similar">Similar Interests</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Results */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : results.length > 0 ? (
          <Row className="g-3">
            {results.map((user) => (
              <Col md={6} lg={4} key={user.id}>
                <Card className="border-0 shadow-sm rounded-4 h-100 card-hover">
                  <Card.Body className="d-flex flex-column">
                    {/* Avatar */}
                    <div className="mb-3 text-center">
                      {user.profileImageUrl ? (
                        <img 
                          src={`/uploads/${user.profileImageUrl}`} 
                          alt={user.name}
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            objectFit: "cover"
                          }}
                        />
                      ) : (
                        <div 
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            margin: "0 auto",
                            color: "white",
                            fontSize: "1.5rem"
                          }}
                        >
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* User Info */}
                    <h6 className="fw-bold text-center">{user.name}</h6>
                    <p className="text-muted small text-center mb-2">{user.email}</p>
                    
                    {user.universityName && (
                      <p className="text-muted small text-center mb-2">
                        <i className="bi bi-building me-1" />{user.universityName}
                      </p>
                    )}

                    {user.bio && (
                      <p className="text-muted small text-center mb-3">"{user.bio}"</p>
                    )}

                    {/* Courses Count */}
                    <div className="text-center small text-primary fw-semibold mb-3">
                      <i className="bi bi-book me-1" />{user.enrolledCoursesCount} Courses
                    </div>

                    {/* View Profile Button */}
                    <Button variant="outline-primary" size="sm" className="rounded-pill fw-semibold mt-auto">
                      <i className="bi bi-person-check me-1" />View Profile
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        ) : searchQuery && !loading ? (
          <Card className="border-0 shadow-sm rounded-4 text-center py-5">
            <Card.Body>
              <i className="bi bi-search text-muted" style={{ fontSize: "3rem" }} className="mb-3 d-block"></i>
              <p className="text-muted">No users found matching your search</p>
            </Card.Body>
          </Card>
        ) : (
          <Card className="border-0 shadow-sm rounded-4 text-center py-5">
            <Card.Body>
              <p className="text-muted">Start typing to search for study partners</p>
            </Card.Body>
          </Card>
        )}
      </Container>
    </div>
  );
}

export default UserSearch;
