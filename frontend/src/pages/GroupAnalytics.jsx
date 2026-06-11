import { useState, useEffect } from "react";
import { Container, Card, Row, Col, Spinner, Badge } from "react-bootstrap";
import { useParams } from "react-router-dom";
import api from "../api";

function GroupAnalytics() {
  const { groupId } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [analyticsRes, timelineRes] = await Promise.all([
          api.get(`/api/analytics/groups/${groupId}`),
          api.get(`/api/analytics/groups/${groupId}/timeline`)
        ]);
        setAnalytics(analyticsRes.data);
        setTimeline(timelineRes.data);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      } finally {
        setLoading(false);
      }
    };

    if (groupId) fetchAnalytics();
  }, [groupId]);

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center" style={{ minHeight: "60vh" }}>
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <Container className="py-5">
        <Card className="border-0 shadow-sm rounded-4 text-center">
          <Card.Body className="py-5">
            <p className="text-muted">Failed to load analytics</p>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  const getEngagementColor = (level) => {
    switch(level) {
      case "HIGHLY_ENGAGED": return "success";
      case "ENGAGED": return "info";
      case "MODERATELY_ENGAGED": return "warning";
      default: return "secondary";
    }
  };

  return (
    <Container className="py-4">
      {/* Header */}
      <div className="mb-4">
        <h4 className="fw-bold">{analytics.groupName} Analytics</h4>
        <p className="text-muted">Group activity and engagement metrics</p>
      </div>

      {/* Key Metrics */}
      <Row className="g-3 mb-4">
        <Col md={3}>
          <Card className="border-0 shadow-sm rounded-3 bg-primary bg-opacity-10">
            <Card.Body className="text-center py-3">
              <h4 className="fw-bold text-primary">{analytics.totalMembers}</h4>
              <p className="text-muted small mb-0">Total Members</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm rounded-3 bg-info bg-opacity-10">
            <Card.Body className="text-center py-3">
              <h4 className="fw-bold text-info">{analytics.totalMessages}</h4>
              <p className="text-muted small mb-0">Messages</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm rounded-3 bg-success bg-opacity-10">
            <Card.Body className="text-center py-3">
              <h4 className="fw-bold text-success">{analytics.totalSessions}</h4>
              <p className="text-muted small mb-0">Study Sessions</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="border-0 shadow-sm rounded-3 bg-warning bg-opacity-10">
            <Card.Body className="text-center py-3">
              <h4 className="fw-bold text-warning">{analytics.upcomingSessions}</h4>
              <p className="text-muted small mb-0">Upcoming</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Detailed Metrics */}
      <Row className="g-3 mb-4">
        <Col md={6}>
          <Card className="border-0 shadow-sm rounded-4">
            <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold">Activity Summary</h6>
            </Card.Header>
            <Card.Body className="p-4">
              <Row className="g-3">
                <Col xs={6}>
                  <div className="p-3 bg-light rounded-3">
                    <p className="text-muted small mb-1">Recent Messages (7 days)</p>
                    <h5 className="fw-bold">{analytics.recentMessages}</h5>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="p-3 bg-light rounded-3">
                    <p className="text-muted small mb-1">Avg Messages/Member</p>
                    <h5 className="fw-bold">{analytics.averageMessagesPerMember.toFixed(2)}</h5>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="border-0 shadow-sm rounded-4">
            <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold">Engagement Status</h6>
            </Card.Header>
            <Card.Body className="p-4 d-flex align-items-center justify-content-between">
              <div>
                <p className="text-muted mb-2">Overall Engagement Level</p>
                <Badge bg={getEngagementColor(analytics.engagementLevel)} className="px-3 py-2">
                  {analytics.engagementLevel.replace(/_/g, " ")}
                </Badge>
              </div>
              <i className="bi bi-graph-up-arrow text-success" style={{ fontSize: "3rem" }}></i>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Activity Timeline */}
      {timeline && Object.keys(timeline).length > 0 && (
        <Card className="border-0 shadow-sm rounded-4">
          <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
            <h6 className="fw-bold">Message Activity (Last 30 Days)</h6>
          </Card.Header>
          <Card.Body className="p-4">
            <div style={{ height: "250px", overflowX: "auto" }}>
              <div className="d-flex gap-2" style={{ minWidth: "100%" }}>
                {Object.entries(timeline).map(([date, count]) => (
                  <div key={date} className="text-center" style={{ flex: "0 0 auto" }}>
                    <div 
                      style={{
                        height: Math.max(20, count * 5) + "px",
                        width: "30px",
                        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        borderRadius: "4px",
                        margin: "0 auto"
                      }}
                    ></div>
                    <p className="text-muted small mt-2" style={{ fontSize: "0.7rem" }}>
                      {new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
}

export default GroupAnalytics;
