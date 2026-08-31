import React, { useState } from 'react';

const StandaloneScriptsInfo = () => {
  const [activeModel, setActiveModel] = useState('skinlens');

  return (
    <div className="animate-fade" style={{ maxWidth: '900px', margin: '1.5rem auto' }}>
      <div className="card">
        {/* Header */}
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="badge badge-secondary" style={{ marginBottom: '0.4rem' }}>
            <i className="fa-solid fa-terminal"></i> Model Inference Scripts
          </span>
          <h2 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f172a' }}>
            Standalone Python AI Model Inference Scripts
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Each of the 3 AI models can be executed independently via CLI or Python modules for testing, batch processing, or API integration.
          </p>
        </div>

        {/* Model Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setActiveModel('skinlens')}
            className={`btn ${activeModel === 'skinlens' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <i className="fa-solid fa-eye"></i> 1. SkinLens YOLO (`skinlens_1.0`)
          </button>

          <button 
            onClick={() => setActiveModel('treatment')}
            className={`btn ${activeModel === 'treatment' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <i className="fa-solid fa-notes-medical"></i> 2. Treatment Model (`treatment_1.0`)
          </button>

          <button 
            onClick={() => setActiveModel('products')}
            className={`btn ${activeModel === 'products' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <i className="fa-solid fa-pills"></i> 3. Products Model (`products_1.0`)
          </button>
        </div>

        {/* Content Box */}
        {activeModel === 'skinlens' && (
          <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
              Model 1: SkinLens AI Image Detection (`skinlens_1.0/standalone_inference.py`)
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '1rem' }}>
              Uses YOLOv8 classification/detection weights (`best.pt`) to detect skin disease category, confidence score, and save bounding-box annotated frames.
            </p>

            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#0d9488', fontWeight: '700' }}>CLI Execution Command:</h4>
            <pre style={{
              background: '#0f172a',
              color: '#38bdf8',
              padding: '1rem',
              borderRadius: '10px',
              overflowX: 'auto',
              fontSize: '0.9rem',
              margin: '0.5rem 0 1.25rem 0'
            }}>
              python skinlens_1.0/standalone_inference.py --image test_lesion.jpg --model skinlens_1.0/best.pt
            </pre>

            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#0d9488', fontWeight: '700' }}>Python Import Usage:</h4>
            <pre style={{
              background: '#0f172a',
              color: '#f1f5f9',
              padding: '1rem',
              borderRadius: '10px',
              overflowX: 'auto',
              fontSize: '0.85rem'
            }}>
{`from skinlens_1_0.standalone_inference import run_skinlens_inference

result = run_skinlens_inference(image_path="skin_image.jpg")
print(result["detected_category"], result["confidence"])`}
            </pre>
          </div>
        )}

        {activeModel === 'treatment' && (
          <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
              Model 2: Treatment & Subtype Model (`treatment_1.0/standalone_inference.py`)
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '1rem' }}>
              Uses Random Forest classifier (`random_forest_skin_model.pkl`), feature preprocessor, label encoder, and medical dataset to predict specific diagnosis subtypes, first-line treatments, prescribed medicines, and active ingredients.
            </p>

            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#0d9488', fontWeight: '700' }}>CLI Execution Command:</h4>
            <pre style={{
              background: '#0f172a',
              color: '#38bdf8',
              padding: '1rem',
              borderRadius: '10px',
              overflowX: 'auto',
              fontSize: '0.9rem',
              margin: '0.5rem 0 1.25rem 0'
            }}>
              python treatment_1.0/standalone_inference.py --category "Eczema" --location "Arm" --symptoms "Itchy red patch" --age 35
            </pre>

            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#0d9488', fontWeight: '700' }}>Python Import Usage:</h4>
            <pre style={{
              background: '#0f172a',
              color: '#f1f5f9',
              padding: '1rem',
              borderRadius: '10px',
              overflowX: 'auto',
              fontSize: '0.85rem'
            }}>
{`from treatment_1_0.standalone_inference import run_treatment_inference

result = run_treatment_inference(
    disease_category="Eczema",
    body_location="Arm",
    symptoms="Scaling patch",
    severity="Moderate",
    age=35
)
print(result["primary_diagnosis"], result["first_line_treatment"])`}
            </pre>
          </div>
        )}

        {activeModel === 'products' && (
          <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
              Model 3: Dermatology Products Classifier (`products_1.0/standalone_inference.py`)
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '1rem' }}>
              Uses Scikit-Learn product pipeline (`dermatology_product_classifier.joblib`) and `market_dermatology_products.csv` dataset to predict Rx/OTC status and match actual market dermatology products.
            </p>

            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#0d9488', fontWeight: '700' }}>CLI Execution Command:</h4>
            <pre style={{
              background: '#0f172a',
              color: '#38bdf8',
              padding: '1rem',
              borderRadius: '10px',
              overflowX: 'auto',
              fontSize: '0.9rem',
              margin: '0.5rem 0 1.25rem 0'
            }}>
              python products_1.0/standalone_inference.py --medicine "Triamcinolone Acetonide" --ingredients "Triamcinolone Acetonide" --category "Eczema"
            </pre>

            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: '#0d9488', fontWeight: '700' }}>Python Import Usage:</h4>
            <pre style={{
              background: '#0f172a',
              color: '#f1f5f9',
              padding: '1rem',
              borderRadius: '10px',
              overflowX: 'auto',
              fontSize: '0.85rem'
            }}>
{`from products_1_0.standalone_inference import run_products_inference

result = run_products_inference(
    prescribed_medicine="Triamcinolone Acetonide 0.1% Cream",
    active_ingredients="Triamcinolone Acetonide",
    disease_category="Eczema"
)
print(result["predicted_status"], len(result["matched_products"]))`}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default StandaloneScriptsInfo;
