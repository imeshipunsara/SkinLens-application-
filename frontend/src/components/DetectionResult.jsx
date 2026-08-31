import React from 'react';

const DetectionResult = ({ scanData, onProceedToVerification, onRescan, apiBaseUrl }) => {
  if (!scanData) return null;

  const { detected_category, confidence, probabilities, original_image_url, annotated_image_url } = scanData;

  const getFullUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${apiBaseUrl}${url}`;
  };

  return (
    <div className="animate-fade" style={{ maxWidth: '850px', margin: '1.5rem auto' }}>
      <div className="card">
        {/* Step Badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <span className="badge badge-primary">
            <i className="fa-solid fa-eye"></i> Step 2 of 3: AI Vision Detection Output
          </span>
          <button onClick={onRescan} className="btn btn-secondary btn-sm">
            <i className="fa-solid fa-rotate-left"></i> Rescan / Upload New Photo
          </button>
        </div>

        <div className="grid-2" style={{ alignItems: 'start', gap: '1.5rem' }}>
          {/* Left Column: Annotated Visual Image */}
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.6rem', color: '#0f172a' }}>
              <i className="fa-solid fa-image" style={{ color: '#0d9488' }}></i> SkinLens AI Annotated Lesion
            </h4>
            <div style={{
              background: '#0f172a',
              borderRadius: '14px',
              overflow: 'hidden',
              border: '1px solid #e2e8f0',
              textAlign: 'center'
            }}>
              <img 
                src={getFullUrl(annotated_image_url || original_image_url)} 
                alt="Detected Lesion" 
                style={{ width: '100%', maxHeight: '350px', objectFit: 'contain' }}
              />
            </div>
          </div>

          {/* Right Column: AI Model Output & Confidence */}
          <div>
            <div style={{
              background: 'linear-gradient(135deg, #f0fdfa 0%, #cffafe 100%)',
              border: '1px solid #99f6e4',
              borderRadius: '14px',
              padding: '1.25rem',
              marginBottom: '1.25rem'
            }}>
              <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', tracking: '1px', fontWeight: '700', color: '#0f766e' }}>
                Primary Detected Category
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', margin: '0.3rem 0 0.6rem 0' }}>
                {detected_category}
              </h3>
              
              {/* Confidence Progress Bar */}
              <div>
                <div className="flex-between" style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.3rem' }}>
                  <span>Detection Confidence</span>
                  <span style={{ color: '#0d9488' }}>{confidence}%</span>
                </div>
                <div style={{ width: '100%', height: '10px', background: '#e2e8f0', borderRadius: '5px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${confidence}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #0d9488 0%, #06b6d4 100%)',
                    borderRadius: '5px'
                  }}></div>
                </div>
              </div>
            </div>

            {/* Probability Breakdown */}
            {probabilities && Object.keys(probabilities).length > 0 && (
              <div>
                <h5 style={{ fontSize: '0.9rem', fontWeight: '700', color: '#475569', marginBottom: '0.6rem' }}>
                  Class Probability Distribution:
                </h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', maxHeight: '180px', overflowY: 'auto' }}>
                  {Object.entries(probabilities).slice(0, 4).map(([cat, prob]) => (
                    <div key={cat} className="flex-between" style={{
                      padding: '0.4rem 0.75rem',
                      background: '#f8fafc',
                      borderRadius: '8px',
                      fontSize: '0.85rem'
                    }}>
                      <span style={{ fontWeight: '500' }}>{cat}</span>
                      <span style={{ fontWeight: '700', color: prob > 50 ? '#0d9488' : '#64748b' }}>{prob}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Verification Call to Action Banner */}
        <div style={{
          marginTop: '1.5rem',
          padding: '1.25rem',
          background: '#f8fafc',
          border: '1.5px dashed #0d9488',
          borderRadius: '14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.75rem',
          textAlign: 'center'
        }}>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>
              <i className="fa-solid fa-user-check" style={{ color: '#0d9488' }}></i> Human Verification Required
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginTop: '0.2rem' }}>
              Confirm detected disease, enter your email identity, and select the affected body location to receive detailed treatment recommendations.
            </p>
          </div>
          <button onClick={onProceedToVerification} className="btn btn-primary btn-lg">
            <span>Proceed to Human Verification & Diagnostic Form</span>
            <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetectionResult;
