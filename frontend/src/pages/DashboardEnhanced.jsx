import { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import { useNavigate } from "react-router-dom";
import { Container, Row, Col, Spinner } from "react-bootstrap";
import api from "../api";

// Import new UI components
import { 
  CardModern, 
  Avatar, 
  BadgeModern, 
  StatCard, 
  ButtonModern,
  SectionHeader,
  LoadingState,
  GroupCard,
  IconBox
} from "../components/UIComponents";
import NotificationBell from "../components/NotificationBell";

function DashboardEnhanced() {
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
    return <LoadingState message="Loading your dashboard…" />;
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)" }}>
      {/* ═══════════════════════════════════════════════════════════════════════════
          NAVBAR - ENHANCED
          ═══════════════════════════════════════════════════════════════════════════ */}
      <nav className="navbar-modern shadow-md sticky-top">
        <Container fluid>
          <div className="d-flex justify-content-between align-items-center w-100 py-3">
            {/* Brand */}
            <div 
              className="navbar-brand-modern cursor-pointer"
              role="button"
              onClick={() => navigate("/dashboard")}
            >
              <IconBox icon="mortarboard-fill" variant="primary" />
              <div>
                <div>StudyGroup</div>
                <small style={{ fontSize: '0.65rem', opacity: 0.8 }}>Finder</small>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="d-none d-lg-flex gap-3 align-items-center">
              <ButtonModern 
                variant="secondary" 
                size="sm"
                icon="search"
                onClick={() => navigate("/groups")}
                className="rounded-pill"
              >
                Browse Groups
              </ButtonModern>
              <ButtonModern 
                variant="secondary" 
                size="sm"
                icon="plus-circle"
                onClick={() => navigate("/create-group")}
                className="rounded-pill"
              >
                Create Group
              </ButtonModern>
              <ButtonModern 
                variant="secondary" 
                size="sm"
                icon="book"
                onClick={() => navigate("/courses")}
                className="rounded-pill"
              >
                Courses
              </ButtonModern>
              <NotificationBell />
              <ButtonModern 
                variant="primary"
                size="sm"
                icon="box-arrow-right"
                onClick={handleLogout}
                className="rounded-pill"
              >
                Logout
              </ButtonModern>
            </div>

            {/* Mobile Menu Toggle */}
            <button className="btn btn-sm btn-outline-light d-lg-none rounded-pill">
              <i className="bi bi-list" />
            </button>
          </div>
        </Container>
      </nav>

      {/* ═══════════════════════════════════════════════════════════════════════════
          MAIN CONTENT
          ═══════════════════════════════════════════════════════════════════════════ */}
      <Container fluid className="py-5">
        <Row className="g-5">
          {/* ─────────────────────────────────────────────────────────────────────
              SIDEBAR - USER PROFILE
              ───────────────────────────────────────────────────────────────────── */}
          <Col lg={4}>
            {/* Profile Card */}
            <CardModern className="card-elevated overflow-hidden animate-in">
              {/* Gradient Header */}
              <div 
                className="bg-gradient-primary-lg" 
                style={{ height: 100 }}
              />

              {/* Profile Content */}
              <div className="p-4" style={{ marginTop: -40 }}>
                {/* Avatar */}
                <div className="text-center mb-4">
                  <Avatar 
                    name={userInfo?.name || "User"} 
                    size="xl"
                    status={true}
                    className="mx-auto"
                    style={{ 
                      border: "4px solid white",
                      boxShadow: "0 4px 15px rgba(99, 102, 241, 0.2)"
                    }}
                  />
                </div>

                {/* User Info */}
                <h5 className="fw-bold text-center mb-1">{userInfo?.name || "User"}</h5>
                <p className="text-muted text-center small mb-4">{userInfo?.email}</p>

                {/* User Stats */}
                <div className="border-top border-bottom py-3 mb-4">
                  <Row className="text-center">
                    <Col xs={6}>
                      <div className="fw-bold text-primary fs-5">{myGroups.length}</div>
                      <small className="text-muted">Groups</small>
                    </Col>
                    <Col xs={6}>
                      <div className="fw-bold text-primary fs-5">12</div>
                      <small className="text-muted">Courses</small>
                    </Col>
                  </Row>
                </div>

                {/* Action Buttons */}
                <div className="d-grid gap-2">
                  <ButtonModern 
                    variant="primary"
                    icon="pencil-square"
                    onClick={() => navigate("/profile-edit")}
                    className="w-100"
                  >
                    Edit Profile
                  </ButtonModern>
                  <ButtonModern 
                    variant="secondary"
                    icon="gear"
                    className="w-100"
                  >
                    Settings
                  </ButtonModern>
                </div>
              </div>
            </CardModern>

            {/* Quick Actions Card */}
            <CardModern className="mt-4 animate-in">
              <div className="p-4">
                <h6 className="fw-bold mb-3">Quick Actions</h6>
                <div className="d-flex flex-column gap-2">
                  <button className="btn btn-light d-flex align-items-center gap-2 justify-content-start">
                    <IconBox icon="plus-circle" variant="primary" />
                    <span>Create New Group</span>
                  </button>
                  <button className="btn btn-light d-flex align-items-center gap-2 justify-content-start">
                    <IconBox icon="search" variant="success" />
                    <span>Browse Groups</span>
                  </button>
                  <button className="btn btn-light d-flex align-items-center gap-2 justify-content-start">
                    <IconBox icon="star" variant="warning" />
                    <span>View Recommendations</span>
                  </button>
                </div>
              </div>
            </CardModern>
          </Col>

          {/* ─────────────────────────────────────────────────────────────────────
              MAIN CONTENT AREA
              ───────────────────────────────────────────────────────────────────── */}
          <Col lg={8}>
            {/* Welcome Section */}
            <div className="mb-5 animate-in-down">
              <SectionHeader 
                title={`Welcome back, ${userInfo?.name?.split(' ')[0]}`}
                subtitle="Here's what's happening with your study groups"
              />
            </div>

            {/* Stats Row */}
            <Row className="g-3 mb-5">
              <Col md={6}>
                <StatCard 
                  value={myGroups.length}
                  label="Active Groups"
                  icon="collection"
                  trend={{ positive: true, value: 8 }}
                />
              </Col>
              <Col md={6}>
                <StatCard 
                  value={48}
                  label="Study Hours This Month"
                  icon="clock-history"
                  trend={{ positive: true, value: 12 }}
                />
              </Col>
            </Row>

            {/* My Groups Section */}
            <div className="mb-5">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <SectionHeader 
                  title="My Study Groups"
                  subtitle={`${myGroups.length} groups`}
                />
                <ButtonModern 
                  variant="primary"
                  icon="plus-circle"
                  size="sm"
                  onClick={() => navigate("/create-group")}
                >
                  New Group
                </ButtonModern>
              </div>

              {/* Groups Grid */}
              {myGroups.length > 0 ? (
                <Row className="g-4">
                  {myGroups.map(group => (
                    <Col key={group.id} lg={6} className="animate-in">
                      <GroupCard 
                        group={group}
                        onViewDetails={() => navigate(`/groups/${group.id}`)}
                      />
                    </Col>
                  ))}
                </Row>
              ) : (
                <CardModern className="text-center py-5">
                  <IconBox icon="inbox" variant="primary" className="mx-auto mb-3" />
                  <p className="fw-semibold text-muted mb-2">No groups yet</p>
                  <p className="text-muted small mb-4">
                    Join or create a study group to get started
                  </p>
                  <ButtonModern 
                    variant="primary"
                    icon="plus-circle"
                    onClick={() => navigate("/create-group")}
                  >
                    Create Your First Group
                  </ButtonModern>
                </CardModern>
              )}
            </div>

            {/* Recent Activity Section */}
            <div>
              <h5 className="fw-bold mb-4">Recent Activity</h5>
              <CardModern className="animate-in">
                <div className="p-4">
                  <div className="d-flex gap-3 mb-3 pb-3 border-bottom">
                    <Avatar name="J" size="md" />
                    <div className="flex-grow-1">
                      <strong>John joined Computer Science 101</strong>
                      <p className="text-muted small mb-0">2 hours ago</p>
                    </div>
                  </div>
                  <div className="d-flex gap-3 pb-3 border-bottom">
                    <Avatar name="S" size="md" />
                    <div className="flex-grow-1">
                      <strong>Sarah commented on your group</strong>
                      <p className="text-muted small mb-0">4 hours ago</p>
                    </div>
                  </div>
                  <div className="d-flex gap-3">
                    <Avatar name="M" size="md" />
                    <div className="flex-grow-1">
                      <strong>Mike shared study material</strong>
                      <p className="text-muted small mb-0">6 hours ago</p>
                    </div>
                  </div>
                </div>
              </CardModern>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default DashboardEnhanced;
