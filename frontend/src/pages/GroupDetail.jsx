import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { Container, Card, Button, Badge, Spinner, Form, InputGroup, Nav, Tab } from "react-bootstrap";
import { toast } from "react-toastify";
import api from "../api";
import useAuth from "../context/useAuth";
import GroupFileSharing from "../components/GroupFileSharing";

export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const stompClientRef = useRef(null);
  const chatEndRef = useRef(null);

  const [sessions, setSessions] = useState([]);
  const [showSessionForm, setShowSessionForm] = useState(false);
  const [sessionForm, setSessionForm] = useState({ title: "", description: "", sessionDate: "" });

  const [activeTab, setActiveTab] = useState("chat");
  const [myEmail, setMyEmail] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (token) {
      try {
        const parts = token.split(".");
        const decoded = JSON.parse(atob(parts[1]));
        setMyEmail(decoded.sub || decoded.email);
      } catch {}
    }
  }, [token]);

  const fetchGroup = useCallback(async () => {
    try {
      const [groupRes, sessionsRes] = await Promise.all([
        api.get(`/api/groups/${id}`),
        api.get(`/api/sessions/group/${id}`),
      ]);
      setGroup(groupRes.data);
      setSessions(sessionsRes.data);
    } catch { setError("Failed to load group details."); }
    finally { setLoading(false); }
  }, [id]);

  const fetchMembers = useCallback(async () => {
    try { const res = await api.get(`/api/groups/${id}/members`); setMembers(res.data); } catch {}
  }, [id]);

  const fetchRequests = useCallback(async () => {
    try { const res = await api.get(`/api/groups/${id}/requests`); setRequests(res.data); } catch {}
  }, [id]);

  const fetchMessages = useCallback(async () => {
    try { const res = await api.get(`/api/chat/${id}/messages`); setMessages(res.data); } catch {}
  }, [id]);

  useEffect(() => { fetchGroup(); fetchMembers(); fetchMessages(); }, [fetchGroup, fetchMembers, fetchMessages]);
  useEffect(() => { if (group?.isCreator) fetchRequests(); }, [group, fetchRequests]);

  // WebSocket
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe(`/topic/chat/${id}`, (frame) => {
          const msg = JSON.parse(frame.body);
          setMessages((prev) => prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]);
        });
      },
      reconnectDelay: 5000,
    });
    client.activate();
    stompClientRef.current = client;
    return () => client.deactivate();
  }, [id, token]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async () => {
    if (!chatInput.trim() || sending) return;
    const content = chatInput.trim();
    setChatInput("");
    setSending(true);
    try {
      const res = await api.post(`/api/chat/${id}/messages`, { content });
      const saved = res.data;
      setMessages((prev) => prev.some((m) => m.id === saved.id) ? prev : [...prev, saved]);
    } catch { setChatInput(content); }
    finally { setSending(false); }
  };

  const handleAccept = async (requestId) => {
    try { await api.post(`/api/groups/requests/${requestId}/accept`); setRequests(p => p.filter(r => r.requestId !== requestId)); fetchGroup(); fetchMembers(); toast.success("Request accepted!"); }
    catch (err) { toast.error(err.response?.data?.message || "Failed to accept request."); }
  };

  const handleReject = async (requestId) => {
    try { await api.post(`/api/groups/requests/${requestId}/reject`); setRequests(p => p.filter(r => r.requestId !== requestId)); toast.info("Request rejected"); }
    catch (err) { toast.error(err.response?.data?.message || "Failed to reject request."); }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm("Remove this member from the group?")) return;
    try { await api.delete(`/api/groups/${id}/members/${memberId}`); fetchMembers(); fetchGroup(); toast.success("Member removed"); }
    catch (err) { toast.error(err.response?.data?.message || "Failed to remove member."); }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/api/sessions/group/${id}`, sessionForm);
      setSessions(p => [...p, res.data]);
      setSessionForm({ title: "", description: "", sessionDate: "" });
      setShowSessionForm(false);
      toast.success("Session scheduled!");
    } catch (err) { toast.error(err.response?.data?.message || "Failed to create session."); }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!window.confirm("Delete this session?")) return;
    try { await api.delete(`/api/sessions/${sessionId}`); setSessions(p => p.filter(s => s.id !== sessionId)); toast.info("Session deleted"); }
    catch (err) { toast.error(err.response?.data?.message || "Failed to delete session."); }
  };

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted">Loading group…</p>
      </div>
    );
  }

  if (error || !group) {
    return (
      <Container className="py-5 text-center">
        <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: 48 }} />
        <p className="mt-3 fw-semibold">{error || "Group not found."}</p>
        <Button variant="outline-primary" className="rounded-pill" onClick={() => navigate("/groups")}>
          <i className="bi bi-arrow-left me-1" />Back to Groups
        </Button>
      </Container>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7ff" }}>
      {/* Header */}
      <div className="bg-sg-gradient-lg text-white py-4">
        <Container>
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <Button variant="outline-light" size="sm" className="rounded-pill"
                onClick={() => navigate("/groups")}>
                <i className="bi bi-arrow-left" />
              </Button>
              <div>
                <h4 className="fw-bold mb-1">{group.name}</h4>
                <p className="mb-0 opacity-75 small">{group.description}</p>
              </div>
            </div>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <Badge bg={group.privacy === "PUBLIC" ? "success" : "warning"} text={group.privacy === "PUBLIC" ? "white" : "dark"} className="rounded-pill px-3 py-2">
                {group.privacy === "PUBLIC" ? <><i className="bi bi-globe2 me-1" />Public</> : <><i className="bi bi-lock-fill me-1" />Private</>}
              </Badge>
              {group.isCreator && (
                <Badge bg="light" text="dark" className="rounded-pill px-3 py-2">
                  <i className="bi bi-shield-check me-1" />Admin
                </Badge>
              )}
              <Badge bg="light" text="dark" className="rounded-pill px-3 py-2">
                <i className="bi bi-people-fill me-1" />{members.length} member{members.length !== 1 ? "s" : ""}
              </Badge>
            </div>
          </div>
        </Container>
      </div>

      <Container className="py-4">
        {/* Tabs */}
        <Tab.Container activeKey={activeTab} onSelect={setActiveTab}>
          <Card className="border-0 shadow-sm rounded-4 overflow-hidden animate-in">
            <Card.Header className="bg-white border-bottom-0 px-4 pt-3 pb-0">
              <Nav variant="pills" className="gap-2">
                <Nav.Item>
                  <Nav.Link eventKey="chat" className="rounded-pill px-3">
                    <i className="bi bi-chat-dots-fill me-1" />Chat
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="members" className="rounded-pill px-3">
                    <i className="bi bi-people-fill me-1" />Members
                    <Badge bg="primary" className="ms-1 rounded-pill">{members.length}</Badge>
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="sessions" className="rounded-pill px-3">
                    <i className="bi bi-calendar-event-fill me-1" />Sessions
                    <Badge bg="primary" className="ms-1 rounded-pill">{sessions.length}</Badge>
                  </Nav.Link>
                </Nav.Item>
                <Nav.Item>
                  <Nav.Link eventKey="files" className="rounded-pill px-3">
                    <i className="bi bi-file-earmark-fill me-1" />Files
                  </Nav.Link>
                </Nav.Item>
                {group.isCreator && (
                  <Nav.Item>
                    <Nav.Link eventKey="requests" className="rounded-pill px-3">
                      <i className="bi bi-person-plus-fill me-1" />Requests
                      {requests.length > 0 && <Badge bg="danger" className="ms-1 rounded-pill badge-pulse">{requests.length}</Badge>}
                    </Nav.Link>
                  </Nav.Item>
                )}
              </Nav>
            </Card.Header>

            <Card.Body className="p-4">
              <Tab.Content>
                {/* ── CHAT ── */}
                <Tab.Pane eventKey="chat">
                  {(!group.isMember && !group.isCreator) ? (
                    <div className="text-center py-5">
                      <i className="bi bi-lock-fill text-muted" style={{ fontSize: 48 }} />
                      <p className="text-muted mt-3">Join the group to access the chat.</p>
                    </div>
                  ) : (
                    <>
                      <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                        <span className="bg-success rounded-circle" style={{ width: 10, height: 10 }} />
                        <span className="fw-semibold small"><i className="bi bi-chat-dots-fill me-1" />Group Chat</span>
                        <span className="text-muted small">· {group.name}</span>
                      </div>

                      <div style={{ maxHeight: 420, overflowY: "auto", padding: "0 4px" }} className="mb-3">
                        {messages.length === 0 && (
                          <div className="text-center py-5">
                            <i className="bi bi-chat-square-text text-muted" style={{ fontSize: 48, opacity: 0.3 }} />
                            <p className="text-muted mt-2">No messages yet. Start the conversation!</p>
                          </div>
                        )}
                        {messages.map((msg, i) => {
                          const isMine = msg.senderEmail === myEmail;
                          return (
                            <div key={msg.id || i} className={`d-flex mb-2 ${isMine ? "justify-content-end" : "justify-content-start"}`}>
                              {!isMine && (
                                <div className="avatar-circle avatar-sm bg-sg-gradient me-2 mt-1">
                                  {msg.senderName?.charAt(0)?.toUpperCase()}
                                </div>
                              )}
                              <div className={`chat-bubble ${isMine ? "chat-mine" : "chat-other"}`}>
                                {!isMine && <div className="fw-semibold small mb-1" style={{ opacity: 0.8 }}>{msg.senderName}</div>}
                                <p className="mb-1" style={{ fontSize: "0.9rem" }}>{msg.content}</p>
                                <div className={`small ${isMine ? "text-white-50" : "text-muted"}`}>
                                  <i className="bi bi-clock me-1" />
                                  {msg.sentAt ? new Date(msg.sentAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}
                                </div>
                              </div>
                              {isMine && (
                                <div className="avatar-circle avatar-sm bg-sg-gradient ms-2 mt-1">
                                  {(myEmail?.charAt(0) || "M").toUpperCase()}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>

                      <InputGroup>
                        <InputGroup.Text className="bg-white"><i className="bi bi-pencil-fill text-muted" /></InputGroup.Text>
                        <Form.Control placeholder="Type a message… (Enter to send)" value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && !sending && sendMessage()}
                          disabled={sending} />
                        <Button className="bg-sg-gradient border-0 px-4" onClick={sendMessage} disabled={sending}>
                          {sending ? <Spinner animation="border" size="sm" /> : <><i className="bi bi-send-fill me-1" />Send</>}
                        </Button>
                      </InputGroup>
                    </>
                  )}
                </Tab.Pane>

                {/* ── MEMBERS ── */}
                <Tab.Pane eventKey="members">
                  <div className="d-flex flex-column gap-2">
                    {members.map((member) => (
                      <Card key={member.id} className="border rounded-3">
                        <Card.Body className="d-flex align-items-center gap-3 py-2 px-3">
                          <div className="avatar-circle avatar-sm bg-sg-gradient">
                            {member.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div className="flex-grow-1">
                            <div className="fw-semibold">{member.name}</div>
                            <small className="text-muted">{member.email}</small>
                          </div>
                          <Badge bg={member.role === "Admin" ? "warning" : "light"}
                            text={member.role === "Admin" ? "dark" : "muted"} className="rounded-pill">
                            {member.role === "Admin" ? <><i className="bi bi-shield-check me-1" />Admin</> : <><i className="bi bi-person me-1" />Member</>}
                          </Badge>
                          {group.isCreator && member.role !== "Admin" && (
                            <Button variant="outline-danger" size="sm" className="rounded-pill"
                              onClick={() => handleRemoveMember(member.id)}>
                              <i className="bi bi-person-x me-1" />Remove
                            </Button>
                          )}
                        </Card.Body>
                      </Card>
                    ))}
                  </div>
                </Tab.Pane>

                {/* ── SESSIONS ── */}
                <Tab.Pane eventKey="sessions">
                  {group.isMember && (
                    <div className="mb-3">
                      <Button variant={showSessionForm ? "outline-secondary" : "primary"}
                        className={`rounded-pill ${!showSessionForm ? "bg-sg-gradient border-0" : ""}`}
                        size="sm" onClick={() => setShowSessionForm(!showSessionForm)}>
                        {showSessionForm ? <><i className="bi bi-x-lg me-1" />Cancel</> : <><i className="bi bi-calendar-plus me-1" />Schedule Session</>}
                      </Button>
                    </div>
                  )}

                  {showSessionForm && (
                    <Card className="border rounded-3 mb-3">
                      <Card.Body>
                        <h6 className="fw-bold mb-3"><i className="bi bi-calendar-event me-2" />New Study Session</h6>
                        <Form onSubmit={handleCreateSession}>
                          <Form.Group className="mb-2">
                            <Form.Control placeholder="Session title" value={sessionForm.title}
                              onChange={e => setSessionForm({ ...sessionForm, title: e.target.value })} required />
                          </Form.Group>
                          <Form.Group className="mb-2">
                            <Form.Control as="textarea" rows={2} placeholder="Description (optional)"
                              value={sessionForm.description}
                              onChange={e => setSessionForm({ ...sessionForm, description: e.target.value })} />
                          </Form.Group>
                          <Form.Group className="mb-3">
                            <Form.Control type="datetime-local" value={sessionForm.sessionDate}
                              onChange={e => setSessionForm({ ...sessionForm, sessionDate: e.target.value })} required />
                          </Form.Group>
                          <Button type="submit" className="rounded-pill bg-sg-gradient border-0" size="sm">
                            Create Session
                          </Button>
                        </Form>
                      </Card.Body>
                    </Card>
                  )}

                  {sessions.length === 0 && (
                    <div className="text-center py-5">
                      <i className="bi bi-calendar-x text-muted" style={{ fontSize: 48, opacity: 0.3 }} />
                      <p className="text-muted mt-2">No sessions scheduled yet.</p>
                    </div>
                  )}

                  <div className="d-flex flex-column gap-2">
                    {sessions.map((session) => (
                      <Card key={session.id} className="border rounded-3">
                        <Card.Body className="d-flex align-items-center gap-3 py-2 px-3">
                          <div className="avatar-circle avatar-sm" style={{ background: "linear-gradient(135deg,#f59e0b,#f97316)" }}>
                            <i className="bi bi-calendar-event-fill" style={{ fontSize: "0.8rem" }} />
                          </div>
                          <div className="flex-grow-1">
                            <div className="fw-semibold">{session.title}</div>
                            {session.description && <small className="text-muted d-block">{session.description}</small>}
                            <small className="text-muted">
                              <i className="bi bi-clock me-1" />
                              {session.sessionDate ? new Date(session.sessionDate).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "TBD"}
                              <span className="ms-2"><i className="bi bi-person me-1" />by {session.createdByName}</span>
                            </small>
                          </div>
                          {(group.isCreator || session.createdByEmail === myEmail) && (
                            <Button variant="outline-danger" size="sm" className="rounded-pill"
                              onClick={() => handleDeleteSession(session.id)} title="Delete session">
                              <i className="bi bi-trash3-fill" />
                            </Button>
                          )}
                        </Card.Body>
                      </Card>
                    ))}
                  </div>
                </Tab.Pane>

                {/* ── FILES ── */}
                <Tab.Pane eventKey="files">
                  {(!group.isMember && !group.isCreator) ? (
                    <div className="text-center py-5">
                      <i className="bi bi-lock-fill text-muted" style={{ fontSize: 48 }} />
                      <p className="text-muted mt-3">Join the group to access shared files.</p>
                    </div>
                  ) : (
                    <GroupFileSharing groupId={id} />
                  )}
                </Tab.Pane>

                {/* ── REQUESTS ── */}
                {group.isCreator && (
                  <Tab.Pane eventKey="requests">
                    {requests.length === 0 && (
                      <div className="text-center py-5">
                        <i className="bi bi-emoji-smile text-muted" style={{ fontSize: 48, opacity: 0.3 }} />
                        <p className="text-muted mt-2">No pending join requests.</p>
                      </div>
                    )}
                    <div className="d-flex flex-column gap-2">
                      {requests.map((req) => (
                        <Card key={req.requestId} className="border rounded-3">
                          <Card.Body className="d-flex align-items-center gap-3 py-2 px-3">
                            <div className="avatar-circle avatar-sm bg-sg-gradient">
                              {req.userName?.charAt(0)?.toUpperCase()}
                            </div>
                            <div className="flex-grow-1">
                              <div className="fw-semibold">{req.userName}</div>
                              <small className="text-muted">{req.userEmail}</small>
                              <small className="text-muted d-block">
                                <i className="bi bi-clock-history me-1" />
                                {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : ""}
                              </small>
                            </div>
                            <div className="d-flex gap-2">
                              <Button variant="success" size="sm" className="rounded-pill"
                                onClick={() => handleAccept(req.requestId)}>
                                <i className="bi bi-check-circle-fill me-1" />Accept
                              </Button>
                              <Button variant="outline-danger" size="sm" className="rounded-pill"
                                onClick={() => handleReject(req.requestId)}>
                                <i className="bi bi-x-circle-fill me-1" />Reject
                              </Button>
                            </div>
                          </Card.Body>
                        </Card>
                      ))}
                    </div>
                  </Tab.Pane>
                )}
              </Tab.Content>
            </Card.Body>
          </Card>
        </Tab.Container>
      </Container>
    </div>
  );
}
