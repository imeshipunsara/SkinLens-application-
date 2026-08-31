import React, { useState } from 'react';
import html2pdf from 'html2pdf.js';

const ClinicalReport = ({ reportData, onNewScan, onOpenMedicineScanner, apiBaseUrl }) => {
  const [downloading, setDownloading] = useState(false);
  if (!reportData) return null;

  const { user_email, vision_scan, verification, treatment_prediction, products_recommendation } = reportData;

  const getFullUrl = (url) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${apiBaseUrl}${url}`;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    const element = document.getElementById('clinical-report-document');
    if (!element) return;

    setDownloading(true);
    const cleanEmail = user_email ? user_email.split('@')[0] : 'patient';
    const filename = `SkinLense_AI_Clinical_Report_${cleanEmail}_${Date.now()}.pdf`;

    const opt = {
      margin: [8, 8, 8, 8],
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf()
      .set(opt)
      .from(element)
      .save()
      .then(() => setDownloading(false))
      .catch((err) => {
        console.error("PDF generation error:", err);
        setDownloading(false);
      });
  };

  return (
    <div className="animate-fade" style={{ maxWidth: '950px', margin: '1.5rem auto' }}>
      {/* Top Banner Actions */}
      <div className="flex-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button onClick={onNewScan} className="btn btn-secondary">
            <i className="fa-solid fa-plus-circle"></i> Start New Skin Scan
          </button>
          {onOpenMedicineScanner && (
            <button onClick={onOpenMedicineScanner} className="btn btn-primary" style={{ background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)' }}>
              <i className="fa-solid fa-prescription-bottle-medical"></i> Scan Medicine Packaging (OCR)
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button 
            onClick={handleDownloadPDF} 
            disabled={downloading}
            className="btn btn-primary"
            style={{ background: '#0d9488' }}
          >
            {downloading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Generating PDF...
              </>
            ) : (
              <>
                <i className="fa-solid fa-file-pdf"></i> Download Report PDF
              </>
            )}
          </button>
          
          <button onClick={handlePrint} className="btn btn-outline">
            <i className="fa-solid fa-print"></i> Print Report
          </button>
        </div>
      </div>

      {/* Main Clinical Report Document Card */}
      <div id="clinical-report-document" className="card" style={{ padding: '2rem', background: '#ffffff' }}>
        {/* Document Header */}
        <div style={{
          borderBottom: '2px solid #e2e8f0',
          paddingBottom: '1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <img src="/logo.png" alt="SkinLense_AI" style={{ height: '48px', width: 'auto' }} />
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                SkinLense_AI Medical Diagnostic Report
              </h2>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                AI-Driven Clinical Decision Support System
              </span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className="badge badge-success" style={{ marginBottom: '0.3rem' }}>
              <i className="fa-solid fa-database"></i> Saved to MySQL Database
            </span>
            <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>
              User Email: <span style={{ color: '#0d9488' }}>{user_email}</span>
            </div>
          </div>
        </div>

        {/* Section 1: Vision Model & Verification Details */}
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <i className="fa-solid fa-camera-retro" style={{ color: '#0d9488' }}></i>
            1. Initial Vision Detection & Human Verification
          </h3>

          <div className="grid-2" style={{ gap: '1.5rem' }}>
            {/* Image Box */}
            <div style={{ background: '#0f172a', borderRadius: '14px', overflow: 'hidden', textAlign: 'center', padding: '0.5rem' }}>
              <img 
                src={getFullUrl(vision_scan?.annotated_image_url || vision_scan?.original_image_url)} 
                alt="Lesion Visual" 
                style={{ width: '100%', maxHeight: '280px', objectFit: 'contain' }}
              />
            </div>

            {/* Verification Metadata Box */}
            <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <div style={{ marginBottom: '0.85rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Detected Category</span>
                <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0d9488' }}>
                  {vision_scan?.detected_category} ({vision_scan?.detected_confidence}% conf)
                </div>
              </div>

              <div className="grid-2" style={{ gap: '0.75rem', marginBottom: '0.85rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>Verified Category</span>
                  <div style={{ fontWeight: '700', color: '#0f172a' }}>{verification?.verified_category}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>Affected Location</span>
                  <div style={{ fontWeight: '700', color: '#0d9488' }}>
                    <i className="fa-solid fa-location-dot"></i> {verification?.body_location}
                  </div>
                </div>
              </div>

              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>Patient Demographic</span>
                  <div style={{ fontWeight: '600' }}>Age: {verification?.patient_age} yrs | {verification?.severity_level}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700' }}>Reported Symptoms</span>
                  <div style={{ fontSize: '0.85rem', color: '#334155' }}>{verification?.symptoms}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Treatment AI Model Output */}
        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <i className="fa-solid fa-user-doctor" style={{ color: '#0d9488' }}></i>
            2. Treatment AI Model Diagnosis & Therapeutic Plan
          </h3>

          <div style={{
            background: 'linear-gradient(135deg, #f0fdfa 0%, #ffffff 100%)',
            border: '1px solid #99f6e4',
            borderRadius: '16px',
            padding: '1.5rem',
            marginBottom: '1.25rem'
          }}>
            <div className="flex-between" style={{ flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#0f766e', fontWeight: '700', textTransform: 'uppercase' }}>Predicted Specific Subtype</span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0f172a', margin: '0.2rem 0' }}>
                  {treatment_prediction?.primary_subtype}
                </h2>
              </div>
              <span className="badge badge-primary" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                Confidence: {treatment_prediction?.subtype_confidence}%
              </span>
            </div>

            {/* Subtypes Ranking */}
            {treatment_prediction?.top_3_subtypes && treatment_prediction.top_3_subtypes.length > 0 && (
              <div style={{ marginBottom: '1.25rem', padding: '0.85rem', background: '#ffffff', borderRadius: '10px', border: '1px solid #ccfbf1' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#475569' }}>Top Ranked Subtype Predictions:</span>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
                  {treatment_prediction.top_3_subtypes.map((sub, idx) => (
                    <div key={sub.diagnosis} style={{ fontSize: '0.85rem' }}>
                      <span style={{ fontWeight: '700', color: idx === 0 ? '#0d9488' : '#64748b' }}>#{idx+1} {sub.diagnosis}:</span>{' '}
                      <span style={{ color: '#334155' }}>{sub.confidence}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid-3" style={{ gap: '1rem' }}>
              <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0d9488' }}>
                  <i className="fa-solid fa-kit-medical"></i> First-Line Treatment
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: '600', color: '#0f172a', marginTop: '0.3rem' }}>
                  {treatment_prediction?.first_line_treatment}
                </p>
              </div>

              <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0d9488' }}>
                  <i className="fa-solid fa-pills"></i> Prescribed Medicine
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: '600', color: '#0f172a', marginTop: '0.3rem' }}>
                  {treatment_prediction?.prescribed_medicine}
                </p>
              </div>

              <div style={{ background: '#ffffff', padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0d9488' }}>
                  <i className="fa-solid fa-flask"></i> Active Ingredients
                </span>
                <p style={{ fontSize: '0.95rem', fontWeight: '600', color: '#0f172a', marginTop: '0.3rem' }}>
                  {treatment_prediction?.active_ingredients}
                </p>
              </div>
            </div>

            {treatment_prediction?.clinical_notes && (
              <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#475569', background: '#f8fafc', padding: '0.85rem', borderRadius: '8px' }}>
                <i className="fa-solid fa-user-nurse" style={{ color: '#0d9488', marginRight: '0.4rem' }}></i>
                <strong>Clinical Notes:</strong> {treatment_prediction.clinical_notes}
              </div>
            )}
          </div>
        </div>

        {/* Section 4: Clinical Certification & Official Stamp Footer */}
        <div style={{ marginTop: '2.5rem', paddingTop: '1.25rem', borderTop: '2px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', maxWidth: '480px' }}>
            <p style={{ margin: '0 0 0.25rem 0', lineHeight: '1.4' }}>
              <strong>Official Medical Disclaimer:</strong> This clinical report is automatically compiled by SkinLense_AI sequentially combining Vision (YOLOv8), Subtype Treatment (Random Forest), and Dermatology Product Matcher models for diagnostic decision support.
            </p>
            <span style={{ fontWeight: '600', color: '#475569' }}>
              Report Generated: {new Date().toLocaleDateString()} | System Status: Verified
            </span>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: '1.05rem', fontWeight: '700', color: '#0d9488', borderBottom: '1.5px solid #0d9488', paddingBottom: '0.2rem', marginBottom: '0.2rem' }}>
              SkinLense_AI Clinical Decision Support
            </div>
            <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Certified AI Diagnostic Document
            </span>
          </div>
        </div>

        {/* Section 3: Products AI Model Output */}
        <div>
          <div className="flex-between" style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <i className="fa-solid fa-prescription-bottle-medical" style={{ color: '#0d9488' }}></i>
              3. Products Model Recommended Dermatology Market Products
            </h3>
            <span className={`badge ${products_recommendation?.prescription_status?.includes('Rx') ? 'badge-warning' : 'badge-success'}`}>
              Classification: {products_recommendation?.prescription_status}
            </span>
          </div>

          {products_recommendation?.matched_products && products_recommendation.matched_products.length > 0 ? (
            <div className="grid-2" style={{ gap: '1.25rem' }}>
              {products_recommendation.matched_products.map((prod, idx) => (
                <div key={prod.sku_id || idx} style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '1.25rem',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease'
                }}>
                  <div className="flex-between" style={{ marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#0d9488', textTransform: 'uppercase' }}>
                      SKU: {prod.sku_id}
                    </span>
                    <span className={`badge ${prod.prescription_status === 'Rx' ? 'badge-warning' : 'badge-primary'}`} style={{ fontSize: '0.75rem' }}>
                      {prod.prescription_status}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.2rem' }}>
                    {prod.brand_name}
                  </h4>
                  <div style={{ fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                    Generic: {prod.generic_name}
                  </div>

                  <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div><strong>Active Ingredients:</strong> {prod.active_ingredients}</div>
                    <div><strong>Form & Strength:</strong> {prod.dosage_form} ({prod.strength}) | {prod.package_size}</div>
                    <div><strong>Manufacturer:</strong> {prod.manufacturer} ({prod.country})</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              No matching market products found in inventory for these ingredients. Please consult a dermatologist.
            </p>
          )}
        </div>

        {/* Section 4: Clinical Certification & Official Stamp Footer */}
        <div style={{ marginTop: '2.5rem', paddingTop: '1.25rem', borderTop: '2px dashed #cbd5e1', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', maxWidth: '480px' }}>
            <p style={{ margin: '0 0 0.25rem 0', lineHeight: '1.4' }}>
              <strong>Official Medical Disclaimer:</strong> This clinical report is automatically compiled by SkinLense_AI sequentially combining Vision (YOLOv8), Subtype Treatment (Random Forest), and Dermatology Product Matcher models for diagnostic decision support.
            </p>
            <span style={{ fontWeight: '600', color: '#475569' }}>
              Report Generated: {new Date().toLocaleDateString()} | System Status: Verified
            </span>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontSize: '1.05rem', fontWeight: '700', color: '#0d9488', borderBottom: '1.5px solid #0d9488', paddingBottom: '0.2rem', marginBottom: '0.2rem' }}>
              SkinLense_AI Clinical Decision Support
            </div>
            <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Certified AI Diagnostic Document
            </span>
          </div>
        </div>

        {/* Interactive Medicine Ingredient OCR Scanner Callout */}
        {onOpenMedicineScanner && (
          <div style={{
            marginTop: '2rem',
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: '#ffffff',
            borderRadius: '16px',
            padding: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
          }}>
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '0.4rem', background: 'rgba(56,189,248,0.2)', color: '#38bdf8' }}>
                <i className="fa-solid fa-camera"></i> Tesseract OCR & AI Models Feature
              </span>
              <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#f8fafc', margin: '0.2rem 0' }}>
                Have physical medicine box or tube packaging?
              </h4>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>
                Scan active ingredients on your medicine container using Tesseract OCR to verify if it matches this treatment plan.
              </p>
            </div>
            <button 
              onClick={onOpenMedicineScanner} 
              className="btn btn-primary" 
              style={{ padding: '0.75rem 1.25rem', fontSize: '0.95rem', background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)' }}
            >
              <i className="fa-solid fa-camera-retro"></i> Open Medicine OCR Scanner
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClinicalReport;
