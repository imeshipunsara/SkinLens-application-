import React, { useState, useRef, useEffect } from 'react';
import { createWorker } from 'tesseract.js';
import html2pdf from 'html2pdf.js';

const MedicineScanner = ({ apiBaseUrl, userEmail = "admin@skinlense.ai" }) => {
  const [scanMode, setScanMode] = useState('camera'); // 'camera', 'upload', 'text'
  const [cameraActive, setCameraActive] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [rawText, setRawText] = useState('');
  
  // OCR Progress State
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState('');

  // Analysis Result State
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleDownloadPDF = () => {
    const element = document.getElementById('medicine-ocr-results-document');
    if (!element) return;

    setDownloadingPdf(true);
    const filename = `SkinLense_AI_Medicine_OCR_Report_${Date.now()}.pdf`;

    const opt = {
      margin: [10, 10, 10, 10],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => setDownloadingPdf(false))
      .catch((err) => {
        console.error("PDF export error:", err);
        setDownloadingPdf(false);
      });
  };

  // Start Camera
  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Unable to access camera. Please allow camera permissions or upload an image file instead.");
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (scanMode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [scanMode]);

  // Capture image snapshot from live camera feed
  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setImagePreview(dataUrl);
    stopCamera();

    // Trigger Tesseract OCR
    processTesseractOcr(dataUrl);
  };

  // Handle File Upload Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        setImagePreview(dataUrl);
        processTesseractOcr(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  // Run Tesseract OCR using tesseract.js WebAssembly Engine
  const processTesseractOcr = async (imageSource) => {
    setOcrLoading(true);
    setOcrProgress(0);
    setOcrStatus('Initializing Tesseract OCR Engine...');
    setError(null);
    setResult(null);

    try {
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setOcrStatus('Recognizing printed text on label...');
            setOcrProgress(Math.round((m.progress || 0) * 100));
          } else if (m.status) {
            setOcrStatus(m.status.charAt(0).toUpperCase() + m.status.slice(1));
          }
        }
      });

      const ret = await worker.recognize(imageSource);
      const extracted = ret.data.text.trim();
      await worker.terminate();

      setRawText(extracted || "No printed text could be recognized automatically. Please adjust image clarity or type ingredients manually.");
      setOcrLoading(false);
      setOcrStatus('OCR Recognition Complete!');

      if (extracted && extracted.length > 3) {
        analyzeIngredientsBackend(extracted, imageSource);
      }
    } catch (err) {
      console.error("Tesseract OCR Error:", err);
      setOcrLoading(false);
      setError("Tesseract OCR failed to process image. You can type or edit the ingredient text manually below.");
    }
  };

  // Send extracted active ingredients to backend AI models pipeline
  const analyzeIngredientsBackend = async (textToAnalyze = rawText, currentImage = imagePreview) => {
    if (!textToAnalyze || textToAnalyze.trim().length < 2) {
      setError("Please provide OCR text or enter medicine active ingredients to analyze.");
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      const res = await fetch(`${apiBaseUrl}/api/analyze-medicine-ingredients`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          raw_text: textToAnalyze,
          user_email: userEmail,
          image_url: currentImage
        })
      });

      if (!res.ok) {
        throw new Error("Backend API failed to analyze medicine ingredients");
      }

      const data = await res.json();
      setResult(data);
      setAnalyzing(false);
    } catch (err) {
      console.error("Analysis Error:", err);
      setError("Failed to connect to backend AI pipeline. Ensure Flask server is running.");
      setAnalyzing(false);
    }
  };

  // Preset Sample Click handler
  const loadPresetSample = (sampleText) => {
    setRawText(sampleText);
    setImagePreview(null);
    analyzeIngredientsBackend(sampleText, null);
  };

  return (
    <div className="card animate-fade" style={{ maxWidth: '1000px', margin: '0 auto', padding: '1.75rem' }}>
      {/* Header */}
      <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '0.4rem' }}>
            <i className="fa-solid fa-camera-retro"></i> Tesseract OCR & AI Models Pipeline
          </span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>
            Scan Medicine Ingredients & Identify Disease Usage
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Capture a photo of medicine packaging, box, or tube label. Tesseract OCR will read active ingredients and query our Product & Treatment AI Models to identify what disease it treats.
          </p>
        </div>

        {/* Mode Switcher */}
        <div style={{ display: 'flex', gap: '0.5rem', background: '#f1f5f9', padding: '0.3rem', borderRadius: '10px' }}>
          <button
            onClick={() => { setScanMode('camera'); setImagePreview(null); }}
            className={`btn btn-sm ${scanMode === 'camera' ? 'btn-primary' : ''}`}
            style={{ background: scanMode === 'camera' ? '#0d9488' : 'transparent', color: scanMode === 'camera' ? '#fff' : '#475569' }}
          >
            <i className="fa-solid fa-video"></i> Camera Stream
          </button>
          <button
            onClick={() => { setScanMode('upload'); setImagePreview(null); }}
            className={`btn btn-sm ${scanMode === 'upload' ? 'btn-primary' : ''}`}
            style={{ background: scanMode === 'upload' ? '#0d9488' : 'transparent', color: scanMode === 'upload' ? '#fff' : '#475569' }}
          >
            <i className="fa-solid fa-upload"></i> Upload Image
          </button>
          <button
            onClick={() => setScanMode('text')}
            className={`btn btn-sm ${scanMode === 'text' ? 'btn-primary' : ''}`}
            style={{ background: scanMode === 'text' ? '#0d9488' : 'transparent', color: scanMode === 'text' ? '#fff' : '#475569' }}
          >
            <i className="fa-solid fa-keyboard"></i> Manual Text
          </button>
        </div>
      </div>

      {error && (
        <div className="badge badge-danger" style={{ width: '100%', padding: '0.85rem', marginBottom: '1.25rem', justifyContent: 'center' }}>
          <i className="fa-solid fa-triangle-exclamation"></i> {error}
        </div>
      )}

      {/* Main Grid: Capture Area & OCR Output */}
      <div className="grid-2" style={{ marginBottom: '1.5rem', alignItems: 'start' }}>
        {/* Left Column: Image / Video Stream */}
        <div style={{ background: '#0f172a', borderRadius: '14px', padding: '1rem', textAlign: 'center', color: '#fff', minHeight: '320px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
          
          {scanMode === 'camera' && !imagePreview && (
            <div style={{ width: '100%', position: 'relative' }}>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                style={{ width: '100%', maxHeight: '280px', borderRadius: '10px', objectFit: 'cover' }}
              />
              <canvas ref={canvasRef} style={{ display: 'none' }} />
              
              {cameraActive && (
                <button 
                  onClick={captureSnapshot} 
                  className="btn btn-primary"
                  style={{ marginTop: '1rem', width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)' }}
                >
                  <i className="fa-solid fa-camera"></i> Capture & Run Tesseract OCR
                </button>
              )}
            </div>
          )}

          {scanMode === 'upload' && !imagePreview && (
            <div 
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
              style={{ border: '2px dashed #0d9488', borderRadius: '12px', padding: '2.5rem 1rem', width: '100%', cursor: 'pointer', background: 'rgba(13, 148, 136, 0.05)' }}
            >
              <i className="fa-solid fa-cloud-arrow-up" style={{ fontSize: '2.5rem', color: '#0d9488', marginBottom: '0.75rem' }}></i>
              <h4 style={{ color: '#f8fafc', fontSize: '1.1rem', marginBottom: '0.25rem' }}>Click or Drag Medicine Package Photo</h4>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Supports JPG, PNG, WEBP ingredient labels</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                style={{ display: 'none' }} 
              />
            </div>
          )}

          {imagePreview && (
            <div style={{ width: '100%', position: 'relative' }}>
              <img 
                src={imagePreview} 
                alt="Medicine Label Captured" 
                style={{ width: '100%', maxHeight: '280px', borderRadius: '10px', objectFit: 'contain' }}
              />
              <button 
                onClick={() => {
                  setImagePreview(null);
                  if (scanMode === 'camera') startCamera();
                }} 
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '0.75rem' }}
              >
                <i className="fa-solid fa-arrows-rotate"></i> Retake / Upload New Photo
              </button>
            </div>
          )}

          {scanMode === 'text' && (
            <div style={{ width: '100%', padding: '1rem', color: '#94a3b8', textAlign: 'center' }}>
              <i className="fa-solid fa-prescription-bottle-medical" style={{ fontSize: '3rem', color: '#0d9488', marginBottom: '0.75rem' }}></i>
              <p style={{ fontSize: '0.9rem' }}>Enter printed active ingredients directly into the text box on the right.</p>
            </div>
          )}
        </div>

        {/* Right Column: OCR Text Recognition & Quick Presets */}
        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.25rem' }}>
          <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
            <label style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f172a' }}>
              <i className="fa-solid fa-align-left" style={{ color: '#0d9488' }}></i> Tesseract OCR Text Output
            </label>
            {ocrLoading && (
              <span className="badge badge-primary" style={{ fontSize: '0.75rem' }}>
                <i className="fa-solid fa-spinner fa-spin"></i> Processing OCR
              </span>
            )}
          </div>

          {/* OCR Progress Bar */}
          {ocrLoading && (
            <div style={{ marginBottom: '0.75rem' }}>
              <div className="flex-between" style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.2rem' }}>
                <span>{ocrStatus}</span>
                <span>{ocrProgress}%</span>
              </div>
              <div style={{ height: '6px', background: '#cbd5e1', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${ocrProgress}%`, height: '100%', background: '#0d9488', transition: 'width 0.3s ease' }}></div>
              </div>
            </div>
          )}

          <textarea
            rows="5"
            className="form-input"
            placeholder="Scanned active ingredients will appear here... (e.g., Imiquimod 5% cream, Hydrocortisone 1%, Ketoconazole 2%)"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            style={{ fontFamily: 'monospace', fontSize: '0.9rem', marginBottom: '1rem', width: '100%' }}
          ></textarea>

          {/* Preset Buttons for Quick Testing */}
          <div style={{ marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '0.4rem' }}>
              Try Preset Medicine Ingredients:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              <button 
                onClick={() => loadPresetSample("Imiquimod 5% Cream (50mg/g)")} 
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
              >
                Imiquimod 5%
              </button>
              <button 
                onClick={() => loadPresetSample("Hydrocortisone 1% Topical Cream")} 
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
              >
                Hydrocortisone 1%
              </button>
              <button 
                onClick={() => loadPresetSample("Triamcinolone Acetonide 0.1% Ointment")} 
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
              >
                Triamcinolone
              </button>
              <button 
                onClick={() => loadPresetSample("Ketoconazole 2% Dermatological Shampoo")} 
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
              >
                Ketoconazole 2%
              </button>
            </div>
          </div>

          <button
            onClick={() => analyzeIngredientsBackend(rawText, imagePreview)}
            disabled={analyzing || !rawText.trim()}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
          >
            {analyzing ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i>
                <span>Querying Product & Treatment Models...</span>
              </>
            ) : (
              <>
                <i className="fa-solid fa-brain"></i>
                <span>Identify Disease & Match Products</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="animate-fade" style={{ borderTop: '2px dashed #e2e8f0', paddingTop: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
              AI Model Indication & Product Analysis Report
            </h3>
            <button
              onClick={handleDownloadPDF}
              disabled={downloadingPdf}
              className="btn btn-primary btn-sm"
              style={{ background: '#0d9488' }}
            >
              {downloadingPdf ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i> Generating PDF...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-file-pdf"></i> Download OCR Report PDF
                </>
              )}
            </button>
          </div>

          <div id="medicine-ocr-results-document" style={{ background: '#ffffff', padding: '1rem', borderRadius: '12px' }}>
            {/* Key Identification Banner: For What Disease Is This Medicine Used? */}
            <div style={{
              background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
              color: '#ffffff',
              borderRadius: '14px',
              padding: '1.5rem',
              marginBottom: '1.5rem',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
            <div className="flex-between" style={{ marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span className="badge badge-success" style={{ fontSize: '0.8rem' }}>
                <i className="fa-solid fa-circle-check"></i> Disease Indication Identified (Treatment Model 2)
              </span>
              <span style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: '700' }}>
                AI Model Confidence: {result.indication_confidence}%
              </span>
            </div>

            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#38bdf8', marginBottom: '0.5rem' }}>
              Used For: {result.primary_disease_indication}
            </h3>

            <p style={{ color: '#cbd5e1', fontSize: '0.95rem', lineHeight: '1.5', marginBottom: '1rem' }}>
              Based on active ingredient <strong>"{result.prescribed_medicine}"</strong> and Tesseract OCR scan matching against clinical datasets, this therapeutic agent is primarily prescribed to treat <strong>{result.primary_disease_indication}</strong>.
            </p>

            {/* Sub-diagnoses Badges */}
            {result.sub_diagnoses_treated && result.sub_diagnoses_treated.length > 0 && (
              <div>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: '700', display: 'block', marginBottom: '0.4rem' }}>
                  Specific Clinical Sub-Diagnoses Treated:
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {result.sub_diagnoses_treated.map((sub, idx) => (
                    <span key={idx} style={{ background: 'rgba(56, 189, 248, 0.15)', border: '1px solid rgba(56, 189, 248, 0.4)', color: '#7dd3fc', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600' }}>
                      <i className="fa-solid fa-stethoscope"></i> {sub}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Grid: Rx/OTC Status + Clinical Guidelines */}
          <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
            {/* Active Ingredients & Classification */}
            <div className="card" style={{ background: '#ffffff' }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <i className="fa-solid fa-pills" style={{ color: '#0d9488' }}></i> Active Drug & Rx Classification
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
                <div>
                  <strong style={{ color: '#64748b' }}>Detected Active Ingredients:</strong>
                  <div style={{ marginTop: '0.3rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {result.extracted_ingredients && result.extracted_ingredients.map((ing, i) => (
                      <span key={i} className="badge badge-primary" style={{ fontSize: '0.8rem' }}>
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.65rem', marginTop: '0.3rem' }}>
                  <strong style={{ color: '#64748b' }}>Prescription Classification (Product Model 3):</strong>
                  <div style={{ marginTop: '0.3rem' }}>
                    <span className={`badge ${result.predicted_rx_status.includes('Prescription') ? 'badge-danger' : 'badge-success'}`} style={{ fontSize: '0.85rem', padding: '0.35rem 0.75rem' }}>
                      <i className={`fa-solid ${result.predicted_rx_status.includes('Prescription') ? 'fa-file-prescription' : 'fa-check'}`}></i> {result.predicted_rx_status}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* First-Line Treatment & Notes */}
            <div className="card" style={{ background: '#ffffff' }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <i className="fa-solid fa-notes-medical" style={{ color: '#06b6d4' }}></i> Therapeutic Care & Directions
              </h4>

              <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div>
                  <strong style={{ color: '#0f172a' }}>First-Line Therapeutic Protocol:</strong>
                  <p style={{ color: '#475569', marginTop: '0.2rem' }}>{result.first_line_treatment}</p>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '0.65rem' }}>
                  <strong style={{ color: '#0f172a' }}>Clinical Care Notes:</strong>
                  <p style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '0.2rem' }}>{result.clinical_notes}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Matched Commercial Products (Product Model 3 Catalog Output - Omit prices & stock) */}
          {result.matched_products && result.matched_products.length > 0 && (
            <div className="card" style={{ background: '#ffffff' }}>
              <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <i className="fa-solid fa-store" style={{ color: '#0d9488' }}></i> Matched Dermatology Products in Catalog ({result.matched_products.length})
              </h4>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', color: '#475569', fontWeight: '700' }}>
                      <th style={{ padding: '0.65rem' }}>Brand Name</th>
                      <th style={{ padding: '0.65rem' }}>Generic Name</th>
                      <th style={{ padding: '0.65rem' }}>Active Ingredients</th>
                      <th style={{ padding: '0.65rem' }}>Form & Strength</th>
                      <th style={{ padding: '0.65rem' }}>Manufacturer</th>
                      <th style={{ padding: '0.65rem' }}>Rx Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.matched_products.map((prod, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '0.65rem', fontWeight: '700', color: '#0d9488' }}>{prod.brand_name}</td>
                        <td style={{ padding: '0.65rem', fontWeight: '600' }}>{prod.generic_name}</td>
                        <td style={{ padding: '0.65rem', color: '#64748b' }}>{prod.active_ingredients}</td>
                        <td style={{ padding: '0.65rem' }}>{prod.dosage_form} ({prod.strength}) | {prod.package_size}</td>
                        <td style={{ padding: '0.65rem', color: '#475569' }}>{prod.manufacturer} ({prod.country})</td>
                        <td style={{ padding: '0.65rem' }}>
                          <span className={`badge ${prod.prescription_status.includes('Rx') ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '0.7rem' }}>
                            {prod.prescription_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineScanner;
