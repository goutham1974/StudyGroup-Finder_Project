import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { 
  CardModern, 
  Avatar, 
  BadgeModern, 
  IconBox,
  StatCard,
  ButtonModern,
  SectionHeader,
  GroupCard,
  EmptyState,
  LoadingState,
  AlertInfo
} from '../components/UIComponents';

/**
 * Component Showcase Page
 * Displays all available UI components with examples
 */
function ComponentShowcase() {
  const sampleGroup = {
    id: 1,
    groupName: "Data Structures Mastery",
    description: "Advanced study group for mastering data structures and algorithms",
    privacy: "PUBLIC",
    memberCount: 24,
    courseName: "CS101"
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", padding: "3rem 0" }}>
      <Container>
        {/* Header */}
        <SectionHeader 
          title="Component Showcase"
          subtitle="All available UI components with examples and usage"
        />

        {/* ═══════════════════════════════════════════════════════════════════════
            AVATARS
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">👤 Avatars</h4>
          <CardModern className="p-4">
            <Row className="g-4">
              <Col lg={2} md={3} sm={4} xs={6}>
                <div className="text-center">
                  <Avatar name="John Doe" size="xs" />
                  <small className="text-muted mt-2 d-block">xs (32px)</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div className="text-center">
                  <Avatar name="Jane Smith" size="sm" />
                  <small className="text-muted mt-2 d-block">sm (40px)</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div className="text-center">
                  <Avatar name="Mike Johnson" size="md" />
                  <small className="text-muted mt-2 d-block">md (48px)</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div className="text-center">
                  <Avatar name="Sarah Lee" size="lg" />
                  <small className="text-muted mt-2 d-block">lg (64px)</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div className="text-center">
                  <Avatar name="Tom Brown" size="xl" />
                  <small className="text-muted mt-2 d-block">xl (80px)</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div className="text-center">
                  <Avatar name="Emily White" size="lg" status={true} />
                  <small className="text-muted mt-2 d-block">with status</small>
                </div>
              </Col>
            </Row>
          </CardModern>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            BADGES
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">🏷️ Badges</h4>
          <CardModern className="p-4">
            <div className="d-flex flex-wrap gap-2">
              <BadgeModern variant="primary">Primary</BadgeModern>
              <BadgeModern variant="success">Success</BadgeModern>
              <BadgeModern variant="warning">Warning</BadgeModern>
              <BadgeModern variant="danger">Danger</BadgeModern>
              <BadgeModern variant="primary" icon="check-circle">With Icon</BadgeModern>
              <BadgeModern variant="success" animated={true}>Animated</BadgeModern>
            </div>
          </CardModern>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            ICON BOXES
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">🎨 Icon Boxes</h4>
          <CardModern className="p-4">
            <Row className="g-4">
              <Col lg={2} md={3} sm={6}>
                <div className="text-center">
                  <IconBox icon="mortarboard-fill" variant="primary" />
                  <small className="text-muted mt-2 d-block">Primary</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={6}>
                <div className="text-center">
                  <IconBox icon="check-circle" variant="success" />
                  <small className="text-muted mt-2 d-block">Success</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={6}>
                <div className="text-center">
                  <IconBox icon="exclamation-triangle" variant="warning" />
                  <small className="text-muted mt-2 d-block">Warning</small>
                </div>
              </Col>
              <Col lg={2} md={3} sm={6}>
                <div className="text-center">
                  <IconBox icon="x-circle" variant="danger" />
                  <small className="text-muted mt-2 d-block">Danger</small>
                </div>
              </Col>
            </Row>
          </CardModern>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            BUTTONS
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">🔘 Buttons</h4>
          <CardModern className="p-4">
            <Row className="g-3">
              <Col lg={6}>
                <h6 className="fw-bold mb-3">Primary Buttons</h6>
                <div className="d-flex flex-wrap gap-2">
                  <ButtonModern variant="primary" size="sm">Small</ButtonModern>
                  <ButtonModern variant="primary" size="md">Medium</ButtonModern>
                  <ButtonModern variant="primary" icon="plus-circle">With Icon</ButtonModern>
                  <ButtonModern variant="primary" isLoading={true}>Loading</ButtonModern>
                </div>
              </Col>
              <Col lg={6}>
                <h6 className="fw-bold mb-3">Secondary Buttons</h6>
                <div className="d-flex flex-wrap gap-2">
                  <ButtonModern variant="secondary" size="sm">Small</ButtonModern>
                  <ButtonModern variant="secondary" size="md">Medium</ButtonModern>
                  <ButtonModern variant="secondary" icon="search">Search</ButtonModern>
                  <ButtonModern variant="secondary" icon="settings" iconPosition="right">Settings</ButtonModern>
                </div>
              </Col>
            </Row>
          </CardModern>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            STAT CARDS
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">📊 Stat Cards</h4>
          <Row className="g-4">
            <Col lg={3} md={6}>
              <StatCard 
                value={2458}
                label="Total Users"
                icon="people"
                trend={{ positive: true, value: 12 }}
              />
            </Col>
            <Col lg={3} md={6}>
              <StatCard 
                value={456}
                label="Active Groups"
                icon="collection"
                trend={{ positive: true, value: 8 }}
              />
            </Col>
            <Col lg={3} md={6}>
              <StatCard 
                value={1234}
                label="Study Hours"
                icon="clock"
                trend={{ positive: false, value: 3 }}
              />
            </Col>
            <Col lg={3} md={6}>
              <StatCard 
                value={98}
                label="Completion Rate"
                icon="check-circle"
                trend={{ positive: true, value: 5 }}
              />
            </Col>
          </Row>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            GROUP CARDS
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">👥 Group Cards</h4>
          <Row className="g-4">
            <Col lg={6}>
              <GroupCard 
                group={sampleGroup}
                onJoin={() => alert('Join clicked')}
                onViewDetails={() => alert('View details clicked')}
              />
            </Col>
            <Col lg={6}>
              <GroupCard 
                group={{ ...sampleGroup, privacy: "PRIVATE", memberCount: 8 }}
                onJoin={() => alert('Join clicked')}
                onViewDetails={() => alert('View details clicked')}
              />
            </Col>
          </Row>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            ALERTS
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">⚠️ Alerts</h4>
          <CardModern className="p-4">
            <div className="d-flex flex-column gap-3">
              <AlertInfo 
                variant="primary"
                title="Information"
                icon="info-circle"
              >
                This is an informational alert
              </AlertInfo>
              <AlertInfo 
                variant="success"
                title="Success!"
                icon="check-circle"
              >
                Your action was completed successfully
              </AlertInfo>
              <AlertInfo 
                variant="warning"
                title="Warning"
                icon="exclamation-triangle"
              >
                Please review this before proceeding
              </AlertInfo>
              <AlertInfo 
                variant="danger"
                title="Error"
                icon="x-circle"
              >
                Something went wrong, please try again
              </AlertInfo>
            </div>
          </CardModern>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            EMPTY & LOADING STATES
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">📭 Empty & Loading States</h4>
          <Row className="g-4">
            <Col lg={6}>
              <EmptyState 
                icon="inbox"
                title="No Groups Found"
                description="Try adjusting your search criteria"
                action={<ButtonModern variant="primary" icon="plus-circle">Create New</ButtonModern>}
              />
            </Col>
            <Col lg={6}>
              <LoadingState message="Loading your study groups..." />
            </Col>
          </Row>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            CARDS
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">🎴 Modern Cards</h4>
          <Row className="g-4">
            <Col lg={6}>
              <CardModern>
                <div className="p-4">
                  <h6 className="fw-bold mb-2">Regular Card</h6>
                  <p className="text-muted mb-0">Standard card with default styling and subtle shadow</p>
                </div>
              </CardModern>
            </Col>
            <Col lg={6}>
              <CardModern elevated={true}>
                <div className="p-4">
                  <h6 className="fw-bold mb-2">Elevated Card</h6>
                  <p className="text-muted mb-0">Card with prominent shadow and strong visual hierarchy</p>
                </div>
              </CardModern>
            </Col>
            <Col lg={6}>
              <CardModern className="animate-in">
                <div className="p-4">
                  <h6 className="fw-bold mb-2">Animated Card</h6>
                  <p className="text-muted mb-0">Card with fade-in animation on page load</p>
                </div>
              </CardModern>
            </Col>
            <Col lg={6}>
              <CardModern className="hover-lift">
                <div className="p-4">
                  <h6 className="fw-bold mb-2">Interactive Card</h6>
                  <p className="text-muted mb-0">Card with lift effect on hover interaction</p>
                </div>
              </CardModern>
            </Col>
          </Row>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            COLOR SYSTEM
            ═══════════════════════════════════════════════════════════════════════ */}
        <div className="mb-5">
          <h4 className="fw-bold mb-4">🎨 Color System</h4>
          <CardModern className="p-4">
            <Row className="g-3">
              <Col lg={2} md={3} sm={4} xs={6}>
                <div 
                  style={{ 
                    backgroundColor: 'var(--primary)',
                    height: 100,
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: '0.5rem'
                  }}
                />
                <small className="fw-bold">Primary</small>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div 
                  style={{ 
                    backgroundColor: 'var(--secondary)',
                    height: 100,
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: '0.5rem'
                  }}
                />
                <small className="fw-bold">Secondary</small>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div 
                  style={{ 
                    backgroundColor: 'var(--success)',
                    height: 100,
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: '0.5rem'
                  }}
                />
                <small className="fw-bold">Success</small>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div 
                  style={{ 
                    backgroundColor: 'var(--warning)',
                    height: 100,
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: '0.5rem'
                  }}
                />
                <small className="fw-bold">Warning</small>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div 
                  style={{ 
                    backgroundColor: 'var(--danger)',
                    height: 100,
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: '0.5rem'
                  }}
                />
                <small className="fw-bold">Danger</small>
              </Col>
              <Col lg={2} md={3} sm={4} xs={6}>
                <div 
                  style={{ 
                    background: 'var(--gradient-primary)',
                    height: 100,
                    borderRadius: 'var(--radius-lg)',
                    marginBottom: '0.5rem'
                  }}
                />
                <small className="fw-bold">Gradient</small>
              </Col>
            </Row>
          </CardModern>
        </div>

        {/* Footer */}
        <CardModern className="text-center p-4 mt-5">
          <p className="text-muted mb-0">
            All components are fully responsive and mobile-friendly. 
            Resize your browser to see responsive behavior.
          </p>
        </CardModern>
      </Container>
    </div>
  );
}

export default ComponentShowcase;
