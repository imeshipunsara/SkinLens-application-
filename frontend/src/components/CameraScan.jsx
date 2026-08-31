import React, { useState, useRef, useEffect } from 'react';

const CameraScan = ({ onScanComplete, apiBaseUrl }) => {
  const [useCamera, setUseCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const [facingMode, setFacingMode] = useState('user');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Initialize or stop camera stream
  useEffect(() => {
    if (useCamera) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [useCamera, facingMode]);

  const startCamera = async () => {
    try {
      setError(null);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Unable to access webcam. Please check permissions or upload a photo instead.");
      setUseCamera(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleCaptureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      const file = new File([blob], "camera_snapshot.jpg", { type: "image/jpeg" });
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(blob));
      setUseCamera(false);
    }, "image/jpeg", 0.92);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleSubmitScan = async () => {
    if (!selectedFile) {
      setError("Please capture or upload a skin lesion image first.");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const res = await fetch(`${apiBaseUrl}/api/scan`, {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data = await res.json();
      setLoading(false);
      onScanComplete(data);
    } catch (err) {
      console.error("Scan upload error:", err);
      setError("Failed to run SkinLens AI Vision detection. Please ensure backend server is running.");
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade" style={{ maxWidth: '780px', margin: '1.5rem auto' }}>
      <div className="card text-center">
        {/* Title Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
            <i className="fa-solid fa-microscope"></i> Step 1 of 3: AI Vision Scan
          </span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>
            Scan or Upload Skin Disease Image
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '0.3rem' }}>
            Open your device camera or upload a clear photo of the affected skin area for SkinLens AI detection.
          </p>
        </div>

        {error && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '0.8rem', marginBottom: '1rem', justifyContent: 'center' }}>
            <i className="fa-solid fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {/* Viewport Area (Camera vs Preview vs Upload Box) */}
        <div style={{
          position: 'relative',
          width: '100%',
          minHeight: '320px',
          maxHeight: '450px',
          background: '#0f172a',
          borderRadius: '16px',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '2px dashed #334155',
          marginBottom: '1.5rem'
        }}>
          {useCamera ? (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                style={{ width: '100%', height: '360px', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                bottom: '1rem',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '1rem'
              }}>
                <button onClick={handleCaptureSnapshot} className="btn btn-primary btn-lg">
                  <i className="fa-solid fa-circle-dot"></i> Capture Snapshot
                </button>
                <button 
                  onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
                  className="btn btn-secondary btn-sm"
                >
                  <i className="fa-solid fa-camera-rotate"></i> Flip Camera
                </button>
              </div>
            </div>
          ) : previewUrl ? (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <img 
                src={previewUrl} 
                alt="Skin Scan Preview" 
                style={{ width: '100%', maxHeight: '360px', objectFit: 'contain' }}
              />
              <button 
                onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
                className="btn btn-danger btn-sm"
                style={{ position: 'absolute', top: '1rem', right: '1rem' }}
              >
                <i className="fa-solid fa-trash"></i> Remove Photo
              </button>
            </div>
          ) : (
            <div 
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              style={{ padding: '2rem', color: '#94a3b8', cursor: 'pointer' }}
            >
              <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize: '3.5rem', color: '#0d9488', marginBottom: '1rem' }}></i>
              <h3 style={{ color: '#f8fafc', fontSize: '1.2rem', fontWeight: '600', marginBottom: '0.4rem' }}>
                Drag & Drop Skin Photo Here
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1rem' }}>
                Supports JPG, PNG, WEBP (Max 10MB)
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                <label className="btn btn-primary">
                  <i className="fa-solid fa-file-image"></i> Browse Files
                  <input type="file" accept="image/*" onChange={handleFileSelect} style={{ display: 'none' }} />
                </label>
                <button onClick={() => setUseCamera(true)} className="btn btn-secondary">
                  <i className="fa-solid fa-video"></i> Open Live Camera
                </button>
              </div>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Action Button */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <button 
            onClick={handleSubmitScan} 
            className="btn btn-primary btn-lg" 
            disabled={loading || !selectedFile}
            style={{ width: '100%', maxWidth: '360px' }}
          >
            {loading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Analyzing with SkinLens AI...
              </>
            ) : (
              <>
                <i className="fa-solid fa-wand-magic-sparkles"></i> Analyze Skin Disease with AI
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CameraScan;
