import { useState, useEffect } from "react";
import { Card, Button, ListGroup, Spinner, Form, Row, Col, Badge } from "react-bootstrap";
import { toast } from "react-toastify";
import api from "../api";

function GroupFileSharing({ groupId }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [description, setDescription] = useState("");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchGroupFiles();
    fetchFileStats();
  }, [groupId]);

  const fetchGroupFiles = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/groups/${groupId}/files`);
      setFiles(response.data);
    } catch (err) {
      console.error("Failed to fetch files:", err);
      toast.error("Failed to load group files");
    } finally {
      setLoading(false);
    }
  };

  const fetchFileStats = async () => {
    try {
      const response = await api.get(`/api/groups/${groupId}/files/stats`);
      setStats(response.data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  };

  const handleFileSelect = (e) => {
    setSelectedFile(e.target.files?.[0] || null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      toast.error("Please select a file to upload");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("description", description);

      await api.post(`/api/groups/${groupId}/files/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      toast.success("File uploaded successfully!");
      setSelectedFile(null);
      setDescription("");
      fetchGroupFiles();
      fetchFileStats();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (fileId, filename) => {
    try {
      const response = await api.get(`/api/groups/${groupId}/files/${fileId}/download`, {
        responseType: "blob"
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.parentElement.removeChild(link);
    } catch (err) {
      toast.error("Failed to download file");
    }
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm("Are you sure you want to delete this file?")) return;

    try {
      await api.delete(`/api/groups/${groupId}/files/${fileId}`);
      toast.success("File deleted successfully");
      fetchGroupFiles();
      fetchFileStats();
    } catch (err) {
      toast.error("Failed to delete file");
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  return (
    <div className="mt-4">
      {/* File Statistics */}
      {stats && (
        <Row className="g-2 mb-4">
          <Col xs={6} md={3}>
            <Card className="border-0 shadow-sm rounded-3 bg-primary bg-opacity-10 text-center">
              <Card.Body className="py-2">
                <h5 className="fw-bold text-primary mb-0">{stats.fileCount}</h5>
                <p className="text-muted small mb-0">Files</p>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3}>
            <Card className="border-0 shadow-sm rounded-3 bg-info bg-opacity-10 text-center">
              <Card.Body className="py-2">
                <h5 className="fw-bold text-info mb-0">{formatFileSize(stats.totalSize)}</h5>
                <p className="text-muted small mb-0">Total Size</p>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={3}>
            <Card className="border-0 shadow-sm rounded-3 bg-success bg-opacity-10 text-center">
              <Card.Body className="py-2">
                <h5 className="fw-bold text-success mb-0">{stats.totalDownloads}</h5>
                <p className="text-muted small mb-0">Downloads</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Upload Form */}
      <Card className="border-0 shadow-sm rounded-4 mb-4">
        <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
          <h6 className="fw-bold"><i className="bi bi-cloud-upload me-2 text-primary" />Upload Files</h6>
        </Card.Header>
        <Card.Body className="p-4">
          <Form onSubmit={handleUpload}>
            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Select File (Max 50MB)</Form.Label>
              <Form.Control
                type="file"
                onChange={handleFileSelect}
                disabled={uploading}
                className="rounded-3"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.jpg,.jpeg,.png,.gif,.zip,.rar"
              />
              <Form.Text className="text-muted small d-block mt-2">
                Supported: PDF, Word, Excel, PowerPoint, Images, Text, Archives
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-medium">Description (Optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a description for this file..."
                className="rounded-3"
                disabled={uploading}
              />
            </Form.Group>

            <Button 
              type="submit" 
              className="bg-sg-gradient border-0 fw-semibold rounded-pill px-4"
              disabled={!selectedFile || uploading}
            >
              {uploading ? (
                <><Spinner animation="border" size="sm" className="me-2" />Uploading...</>
              ) : (
                <><i className="bi bi-upload me-2" />Upload File</>
              )}
            </Button>
          </Form>
        </Card.Body>
      </Card>

      {/* Files List */}
      <Card className="border-0 shadow-sm rounded-4">
        <Card.Header className="bg-white border-bottom-0 pt-4 px-4 pb-0">
          <h6 className="fw-bold"><i className="bi bi-folder me-2 text-primary" />Shared Files</h6>
        </Card.Header>
        <Card.Body className="p-0">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : files.length > 0 ? (
            <ListGroup variant="flush">
              {files.map((file) => (
                <ListGroup.Item key={file.id} className="border-0 border-bottom py-3 px-4">
                  <Row className="align-items-center g-3">
                    <Col md={6}>
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <i className={`bi bi-file-${getFileIcon(file.fileType)} text-primary`} style={{ fontSize: "1.5rem" }}></i>
                          <div>
                            <p className="fw-semibold mb-0">{file.originalFilename}</p>
                            <p className="text-muted small mb-0">
                              {file.uploadedBy} • {new Date(file.uploadedAt).toLocaleDateString()} • {file.fileSize && formatFileSize(file.fileSize)}
                            </p>
                            {file.description && (
                              <p className="text-muted small mb-0 mt-1">"{file.description}"</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </Col>
                    <Col md={3} className="text-center">
                      <Badge bg="light" text="dark" className="me-2">
                        <i className="bi bi-download me-1" />{file.downloadCount}
                      </Badge>
                    </Col>
                    <Col md={3} className="text-end">
                      <Button 
                        size="sm" 
                        variant="outline-primary" 
                        className="rounded-pill me-2"
                        onClick={() => handleDownload(file.id, file.originalFilename)}
                      >
                        <i className="bi bi-download me-1" />Download
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline-danger" 
                        className="rounded-pill"
                        onClick={() => handleDelete(file.id)}
                      >
                        <i className="bi bi-trash" />
                      </Button>
                    </Col>
                  </Row>
                </ListGroup.Item>
              ))}
            </ListGroup>
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-inbox text-muted" style={{ fontSize: "2rem" }}></i>
              <p className="text-muted mt-3">No files shared yet. Upload a file to get started!</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}

function getFileIcon(fileType) {
  if (!fileType) return "earmark";
  
  if (fileType.includes("pdf")) return "pdf";
  if (fileType.includes("word") || fileType.includes("document")) return "doc";
  if (fileType.includes("excel") || fileType.includes("spreadsheet")) return "spreadsheet";
  if (fileType.includes("powerpoint") || fileType.includes("presentation")) return "presentation";
  if (fileType.includes("image")) return "image";
  if (fileType.includes("text")) return "text";
  if (fileType.includes("zip") || fileType.includes("rar") || fileType.includes("archive")) return "zip";
  
  return "earmark";
}

export default GroupFileSharing;
