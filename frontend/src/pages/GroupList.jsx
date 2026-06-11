import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, Button, Badge, Spinner, Form, InputGroup } from "react-bootstrap";
import api from "../api";

export default function GroupList() {
  const navigate = useNavigate();

  const [groups, setGroups] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [search, setSearch] = useState("");
  const [courseId, setCourseId] = useState("");
  const [actionState, setActionState] = useState({});

  const fetchGroups = useCallback(async (s, c) => {
    setLoading(true);
    try {
      const params = {};
      if (s) params.search = s;
      if (c) params.courseId = c;
      const res = await api.get("/api/groups", { params });
      setGroups(res.data);
      setFetchError("");
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "Failed to load groups.";
      setFetchError(typeof msg === "string" ? msg : "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroups("", "");
    api.get("/user/courses").then(r => setCourses(r.data)).catch(() => {});
  }, [fetchGroups]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchGroups(search, courseId);
  };

  const handleAction = async (e, group) => {
    e.stopPropagation();
    const isPublic = group.privacy === "PUBLIC";
    const endpoint = isPublic ? `/api/groups/join/${group.id}` : `/api/groups/request/${group.id}`;

    setActionState(prev => ({ ...prev, [group.id]: { processing: true, message: "", isError: false } }));

    try {
      await api.post(endpoint);
      setGroups(prev => prev.map(g =>
        g.id === group.id
          ? { ...g, isMember: isPublic ? true : g.isMember, isPending: isPublic ? false : true }
          : g
      ));
      setActionState(prev => ({ ...prev, [group.id]: { processing: false, message: "", isError: false } }));
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || "Action failed.";
      setActionState(prev => ({
        ...prev,
        [group.id]: { processing: false, message: typeof msg === "string" ? msg : "Error", isError: true },
      }));
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7ff" }}>
      {/* Header */}
      <div className="bg-sg-gradient-lg text-white py-4">
        <Container>
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <h3 className="fw-bold mb-0"><i className="bi bi-collection-fill me-2" />Study Group Finder</h3>
            <div className="d-flex gap-2">
              <Button variant="light" className="rounded-pill fw-semibold" size="sm"
                onClick={() => navigate("/create-group")}>
                <i className="bi bi-plus-circle-fill me-1" />Create Group
              </Button>
              <Button variant="outline-light" className="rounded-pill" size="sm"
                onClick={() => navigate("/dashboard")}>
                <i className="bi bi-house-door-fill me-1" />Dashboard
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-4">
        {/* Search + Filter Bar */}
        <Card className="border-0 shadow-sm rounded-4 mb-4 animate-in">
          <Card.Body className="p-3">
            <Form onSubmit={handleSearch}>
              <Row className="g-2 align-items-end">
                <Col md={5}>
                  <InputGroup>
                    <InputGroup.Text className="bg-white"><i className="bi bi-search text-muted" /></InputGroup.Text>
                    <Form.Control placeholder="Search groups by name or description..."
                      value={search} onChange={e => setSearch(e.target.value)} />
                  </InputGroup>
                </Col>
                <Col md={4}>
                  <Form.Select value={courseId} onChange={e => setCourseId(e.target.value)}>
                    <option value="">All Courses</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.courseName}</option>)}
                  </Form.Select>
                </Col>
                <Col md={3}>
                  <Button type="submit" className="w-100 bg-sg-gradient border-0 rounded-pill fw-semibold">
                    <i className="bi bi-search me-1" />Search
                  </Button>
                </Col>
              </Row>
            </Form>
          </Card.Body>
        </Card>

        {/* Title Row */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold mb-0">Browse Study Groups</h5>
          {!loading && !fetchError && (
            <Badge bg="light" text="muted" className="px-3 py-2 rounded-pill fs-6">
              {groups.length} group{groups.length !== 1 ? "s" : ""} found
            </Badge>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" className="mb-3" />
            <p className="text-muted">Loading groups...</p>
          </div>
        )}

        {/* Error */}
        {!loading && fetchError && (
          <div className="alert alert-danger rounded-3">
            <i className="bi bi-exclamation-triangle-fill me-2" />{fetchError}
          </div>
        )}

        {/* Empty */}
        {!loading && !fetchError && groups.length === 0 && (
          <Card className="border-0 shadow-sm rounded-4 text-center py-5">
            <Card.Body>
              <i className="bi bi-search text-muted" style={{ fontSize: 56, opacity: 0.3 }} />
              <p className="fw-semibold text-muted mt-3 mb-3">No study groups found.</p>
              <Button className="rounded-pill bg-sg-gradient border-0" onClick={() => navigate("/create-group")}>
                <i className="bi bi-plus-circle-fill me-1" />Create the first one!
              </Button>
            </Card.Body>
          </Card>
        )}

        {/* Groups Grid */}
        {!loading && !fetchError && groups.length > 0 && (
          <Row className="g-3">
            {groups.map((group, idx) => {
              const state = actionState[group.id] || {};
              const isPublic = group.privacy === "PUBLIC";

              let btnVariant = isPublic ? "primary" : "warning";
              let btnLabel = isPublic
                ? <><i className="bi bi-person-plus-fill me-1" />Join Group</>
                : <><i className="bi bi-send me-1" />Request to Join</>;
              let btnDisabled = state.processing;
              let btnClassName = isPublic ? "bg-sg-gradient border-0" : "";

              if (group.isMember) {
                btnVariant = "success"; btnLabel = <><i className="bi bi-check-circle-fill me-1" />Joined</>;
                btnDisabled = true; btnClassName = "";
              } else if (group.isPending) {
                btnVariant = "secondary"; btnLabel = <><i className="bi bi-hourglass-split me-1" />Pending</>;
                btnDisabled = true; btnClassName = "";
              } else if (group.isCreator) {
                btnVariant = "info"; btnLabel = <><i className="bi bi-shield-check me-1" />Your Group</>;
                btnDisabled = true; btnClassName = "";
              }

              return (
                <Col sm={6} lg={4} key={group.id}>
                  <Card className="border-0 shadow-sm rounded-4 h-100 card-hover animate-in"
                    role="button" onClick={() => navigate(`/groups/${group.id}`)}
                    style={{ animationDelay: `${idx * 0.03}s` }}>
                    <Card.Body className="d-flex flex-column">
                      {/* Top row */}
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <div className="avatar-circle bg-sg-gradient">
                          {group.name?.charAt(0)?.toUpperCase() || "G"}
                        </div>
                        <Badge bg={isPublic ? "success" : "secondary"} className="rounded-pill ms-auto">
                          {isPublic ? <><i className="bi bi-globe2 me-1" />Public</> : <><i className="bi bi-lock-fill me-1" />Private</>}
                        </Badge>
                      </div>

                      <h6 className="fw-bold">{group.name}</h6>
                      <p className="text-muted small flex-grow-1" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {group.description}
                      </p>

                      <div className="d-flex flex-wrap gap-2 mb-3">
                        {group.courseName && (
                          <Badge bg="light" text="primary" className="rounded-pill border border-primary-subtle">
                            <i className="bi bi-book-fill me-1" />{group.courseName}
                          </Badge>
                        )}
                        <Badge bg="light" text="dark" className="rounded-pill border">
                          <i className="bi bi-people-fill me-1" />{group.memberCount || 0} members
                        </Badge>
                      </div>

                      <div className="d-flex gap-2">
                        <Button variant={btnVariant} size="sm" className={`rounded-pill flex-grow-1 ${btnClassName}`}
                          disabled={btnDisabled}
                          onClick={(e) => {
                            if (!group.isMember && !group.isPending && !group.isCreator) handleAction(e, group);
                            else e.stopPropagation();
                          }}>
                          {state.processing ? <><Spinner animation="border" size="sm" className="me-1" />Processing...</> : btnLabel}
                        </Button>
                        {(group.isMember || group.isCreator) && (
                          <Button variant="outline-primary" size="sm" className="rounded-pill"
                            onClick={(e) => { e.stopPropagation(); navigate(`/groups/${group.id}`); }}>
                            <i className="bi bi-arrow-right-circle-fill" />
                          </Button>
                        )}
                      </div>
                      {state.message && state.isError && (
                        <small className="text-danger mt-2">{state.message}</small>
                      )}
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
