import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Container, Card, Form, Button, Alert, Spinner, Row, Col } from "react-bootstrap";
import { toast } from "react-toastify";
import useAuth from "../context/useAuth";
import api from "../api";

function ProfileEdit() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState(null);
  const [profileImageUrl, setProfileImageUrl] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    name: "", email: "", bio: "",
    universityName: "", universityPassingYear: "", universityPassingGPA: "",
    secondarySchool: "", secondarySchoolPassingYear: "", secondarySchoolPercentage: "",
    higherSecondarySchool: "", higherSecondaryPassingYear: "", higherSecondaryPercentage: "",
  });


  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        setLoading(true);
        const parts = token.split(".");
        const decoded = JSON.parse(atob(parts[1]));
        const email = decoded.sub;

        const response = await api.get("/user/profile", { params: { email } });
        setUserId(response.data.id);
        setProfileImageUrl(response.data.profileImageUrl);
        if (response.data.profileImageUrl) {
          setImagePreview(`/uploads/${response.data.profileImageUrl}`);
        }
        setFormData({
          name: response.data.name || "",
          email: response.data.email || "",
          bio: response.data.bio || "",
          universityName: response.data.universityName || "",
          universityPassingYear: response.data.universityPassingYear || "",
          universityPassingGPA: response.data.universityPassingGPA || "",
          secondarySchool: response.data.secondarySchool || "",
          secondarySchoolPassingYear: response.data.secondarySchoolPassingYear || "",
          secondarySchoolPercentage: response.data.secondarySchoolPercentage || "",
          higherSecondarySchool: response.data.higherSecondarySchool || "",
          higherSecondaryPassingYear: response.data.higherSecondaryPassingYear || "",
          higherSecondaryPercentage: response.data.higherSecondaryPercentage || ""
        });
      } catch { setError("Failed to load profile information"); }
      finally { setLoading(false); }
    };
    if (token) fetchUserInfo();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size exceeds 5MB limit");
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload file
    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);
      
      const response = await api.post(`/user/${userId}/upload-avatar`, formDataUpload, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      setProfileImageUrl(response.data.filename);
      toast.success("Profile image updated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload image");
      setImagePreview(profileImageUrl ? `/uploads/${profileImageUrl}` : null);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) { setError("User ID not found"); return; }

    setSubmitting(true);
    setError("");

    try {
      await api.put(`/user/profile/${userId}`, formData);
      toast.success("Profile updated successfully!");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted">Loading profile...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f5f7ff" }}>
      {/* Header */}
      <div className="bg-sg-gradient-lg text-white py-4">
        <Container>
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="fw-bold mb-0"><i className="bi bi-person-fill-gear me-2" />Edit Profile</h3>
            <Button variant="light" className="rounded-pill fw-semibold" size="sm"
              onClick={() => navigate("/dashboard")}>
              <i className="bi bi-arrow-left me-1" />Back
            </Button>
          </div>
        </Container>
      </div>

      <Container className="py-4" style={{ maxWidth: 780 }}>
        {error && <Alert variant="danger" className="rounded-3">{error}</Alert>}

        <Form onSubmit={handleSubmit}>

          {/* Profile Picture */}
          <Card className="border-0 shadow-sm rounded-4 mb-3 animate-in">
            <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold"><i className="bi bi-image me-2 text-primary" />Profile Picture</h6>
            </Card.Header>
            <Card.Body className="px-4 pb-4 pt-3">
              <Row className="align-items-center g-4">
                <Col md={3} className="text-center">
                  <div 
                    style={{
                      width: "120px",
                      height: "120px",
                      margin: "0 auto",
                      borderRadius: "50%",
                      overflow: "hidden",
                      backgroundColor: "#f0f0f0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <i className="bi bi-person-fill text-secondary" style={{ fontSize: "3rem" }}></i>
                    )}
                  </div>
                </Col>
                <Col md={9}>
                  <Form.Group>
                    <Form.Label className="fw-medium small d-block mb-2">Upload New Photo</Form.Label>
                    <Form.Control 
                      type="file" 
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="rounded-3"
                    />
                    <Form.Text className="text-muted small d-block mt-2">
                      Max size: 5MB. Supported formats: JPG, PNG, GIF, WebP
                    </Form.Text>
                    {uploading && <Spinner animation="border" size="sm" className="mt-3" />}
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Basic Information */}
          <Card className="border-0 shadow-sm rounded-4 mb-3 animate-in">
            <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold"><i className="bi bi-person-fill me-2 text-primary" />Basic Information</h6>
            </Card.Header>
            <Card.Body className="px-4 pb-4 pt-2">
              <Row className="g-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Full Name *</Form.Label>
                    <Form.Control name="name" value={formData.name} onChange={handleChange} required className="rounded-3" />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Email *</Form.Label>
                    <Form.Control name="email" value={formData.email} disabled className="rounded-3 bg-light" />
                  </Form.Group>
                </Col>
                <Col md={12}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Bio</Form.Label>
                    <Form.Control as="textarea" rows={3} name="bio" value={formData.bio}
                      onChange={handleChange} placeholder="Tell us about yourself" className="rounded-3" />
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* University Details */}
          <Card className="border-0 shadow-sm rounded-4 mb-3 animate-in">
            <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold"><i className="bi bi-building me-2 text-primary" />University Details</h6>
            </Card.Header>
            <Card.Body className="px-4 pb-4 pt-2">
              <Row className="g-3">
                <Col md={5}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">University Name</Form.Label>
                    <Form.Control name="universityName" value={formData.universityName}
                      onChange={handleChange} className="rounded-3" />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Graduation Year</Form.Label>
                    <Form.Control type="number" name="universityPassingYear"
                      value={formData.universityPassingYear} onChange={handleChange} className="rounded-3" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">GPA</Form.Label>
                    <Form.Control type="number" name="universityPassingGPA"
                      value={formData.universityPassingGPA} onChange={handleChange}
                      step="0.01" min="0" max="10" className="rounded-3" />
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Secondary School */}
          <Card className="border-0 shadow-sm rounded-4 mb-3 animate-in">
            <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold"><i className="bi bi-mortarboard me-2 text-primary" />Secondary School (10th)</h6>
            </Card.Header>
            <Card.Body className="px-4 pb-4 pt-2">
              <Row className="g-3">
                <Col md={5}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">School Name</Form.Label>
                    <Form.Control name="secondarySchool" value={formData.secondarySchool}
                      onChange={handleChange} className="rounded-3" />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Passing Year</Form.Label>
                    <Form.Control type="number" name="secondarySchoolPassingYear"
                      value={formData.secondarySchoolPassingYear} onChange={handleChange} className="rounded-3" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Percentage</Form.Label>
                    <Form.Control type="number" name="secondarySchoolPercentage"
                      value={formData.secondarySchoolPercentage} onChange={handleChange}
                      step="0.01" min="0" max="100" className="rounded-3" />
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Higher Secondary */}
          <Card className="border-0 shadow-sm rounded-4 mb-3 animate-in">
            <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
              <h6 className="fw-bold"><i className="bi bi-mortarboard-fill me-2 text-primary" />Higher Secondary (12th)</h6>
            </Card.Header>
            <Card.Body className="px-4 pb-4 pt-2">
              <Row className="g-3">
                <Col md={5}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">School Name</Form.Label>
                    <Form.Control name="higherSecondarySchool" value={formData.higherSecondarySchool}
                      onChange={handleChange} className="rounded-3" />
                  </Form.Group>
                </Col>
                <Col md={3}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Passing Year</Form.Label>
                    <Form.Control type="number" name="higherSecondaryPassingYear"
                      value={formData.higherSecondaryPassingYear} onChange={handleChange} className="rounded-3" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="fw-medium small">Percentage</Form.Label>
                    <Form.Control type="number" name="higherSecondaryPercentage"
                      value={formData.higherSecondaryPercentage} onChange={handleChange}
                      step="0.01" min="0" max="100" className="rounded-3" />
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Actions */}
          <div className="d-flex gap-3 justify-content-end animate-in">
            <Button variant="outline-secondary" className="rounded-pill px-4" onClick={() => navigate("/dashboard")}
              disabled={submitting || uploading}>
              Cancel
            </Button>
            <Button type="submit" className="rounded-pill px-4 bg-sg-gradient border-0 fw-semibold" disabled={submitting || uploading}>
              {submitting ? <><Spinner animation="border" size="sm" className="me-2" />Saving...</> : <><i className="bi bi-check-circle-fill me-1" />Save Changes</>}
            </Button>
          </div>
        </Form>
      </Container>
    </div>
  );
}

export default ProfileEdit;
