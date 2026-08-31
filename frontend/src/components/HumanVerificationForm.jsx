import React, { useState } from 'react';

const BODY_LOCATIONS = [
  "Nose", "Face", "Scalp", "Neck", "Arm", "Hand", 
  "Chest", "Back", "Abdomen", "Leg", "Foot", "General Skin"
];

const HumanVerificationForm = ({ scanData, onSubmitVerification, onBack, apiBaseUrl }) => {
  const categoriesList = scanData?.categories_list || [
    "Eczema",
    "Melanoma",
    "Atopic Dermatitis",
    "Basal Cell Carcinoma (BCC)",
    "Melanocytic Nevi (NV)",
    "Benign Keratosis-like Lesions (BKL)",
    "Psoriasis, Lichen Planus and related conditions",
    "Seborrheic Keratoses and other Benign Tumors",
    "Tinea Ringworm Candidiasis and other Fungal Infections",
    "Warts, Molluscum and other Viral Infections"
  ];

  const [email, setEmail] = useState('');
  const [verifiedCategory, setVerifiedCategory] = useState(scanData?.detected_category || categoriesList[0]);
  const [bodyLocation, setBodyLocation] = useState('Nose');
  const [severity, setSeverity] = useState('Moderate');
  const [patientAge, setPatientAge] = useState(38);
  const [symptoms, setSymptoms] = useState('Scaling erythematous patch with mild itching and translucent margin.');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      setError("Please enter a valid email address to identify your session data.");
      return;
    }

    if (!bodyLocation) {
      setError("Please select the affected body location.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      email,
      verified_category: verifiedCategory,
      body_location: bodyLocation,
      severity,
      patient_age: Number(patientAge),
      symptoms,
      scan_id: scanData?.scan_id
    };

    try {
      const res = await fetch(`${apiBaseUrl}/api/verify-and-diagnose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const reportData = await res.json();
      setSubmitting(false);
      onSubmitVerification(reportData);
    } catch (err) {
      console.error("Verification submit error:", err);
      setError("Failed to generate clinical treatment report. Please check server status.");
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade" style={{ maxWidth: '780px', margin: '1.5rem auto' }}>
      <div className="card">
        {/* Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="badge badge-warning" style={{ marginBottom: '0.4rem' }}>
            <i className="fa-solid fa-clipboard-check"></i> Step 3 of 3: Human Verification & Details
          </span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a' }}>
            Verify Detection & Enter Location Information
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Enter your email to identify your scan record in our database (no password or user account required). Confirm disease category and specify where on your body the condition exists.
          </p>
        </div>

        {error && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '0.8rem', marginBottom: '1.25rem', justifyContent: 'center' }}>
            <i className="fa-solid fa-triangle-exclamation"></i> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* User Email Field */}
          <div className="form-group">
            <label className="form-label">
              <i className="fa-solid fa-envelope" style={{ color: '#0d9488' }}></i> User Email Address (Identity Tracking)
            </label>
            <input 
              type="email" 
              className="form-input"
              placeholder="e.g. user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Your detection history will be securely saved under this email in our database. No password needed.
            </span>
          </div>

          <div className="grid-2">
            {/* Verified Disease Category */}
            <div className="form-group">
              <label className="form-label">
                <i className="fa-solid fa-disease" style={{ color: '#0d9488' }}></i> Confirm Disease Category
              </label>
              <select 
                className="form-select"
                value={verifiedCategory}
                onChange={(e) => setVerifiedCategory(e.target.value)}
              >
                {categoriesList.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Affected Body Location */}
            <div className="form-group">
              <label className="form-label">
                <i className="fa-solid fa-child-reaching" style={{ color: '#0d9488' }}></i> Affected Body Location
              </label>
              <select 
                className="form-select"
                value={bodyLocation}
                onChange={(e) => setBodyLocation(e.target.value)}
              >
                {BODY_LOCATIONS.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid-3">
            {/* Severity Level */}
            <div className="form-group">
              <label className="form-label">
                <i className="fa-solid fa-gauge-high" style={{ color: '#0d9488' }}></i> Severity Level
              </label>
              <select 
                className="form-select"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>

            {/* Patient Age */}
            <div className="form-group">
              <label className="form-label">
                <i className="fa-solid fa-hospital-user" style={{ color: '#0d9488' }}></i> Patient Age
              </label>
              <input 
                type="number" 
                className="form-input"
                min="1"
                max="120"
                value={patientAge}
                onChange={(e) => setPatientAge(e.target.value)}
              />
            </div>

            {/* AI Vision Model Initial Score */}
            <div className="form-group">
              <label className="form-label">
                <i className="fa-solid fa-shield-halved" style={{ color: '#0d9488' }}></i> Vision Model Score
              </label>
              <div className="form-input" style={{ background: '#f8fafc', fontWeight: '700', color: '#0d9488' }}>
                {scanData?.confidence || 95}% Confidence
              </div>
            </div>
          </div>

          {/* Key Symptoms */}
          <div className="form-group">
            <label className="form-label">
              <i className="fa-solid fa-notes-medical" style={{ color: '#0d9488' }}></i> Describe Key Symptoms
            </label>
            <textarea 
              className="form-textarea"
              rows="3"
              placeholder="Describe itchiness, color changes, texture, papules, ulceration, or duration..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
            ></textarea>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" onClick={onBack} className="btn btn-secondary">
              <i className="fa-solid fa-arrow-left"></i> Back
            </button>
            <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={submitting}>
              {submitting ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i> Executing Treatment & Products AI Models...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-notes-medical"></i> Generate Comprehensive Treatment & Products Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default HumanVerificationForm;
