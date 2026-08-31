<<<<<<< HEAD
<<<<<<< HEAD
# Skincare-SkinLens-application-
Final-year project: An AI-powered system for skin disease detection, clinical decision support, and skincare product recommendations.
=======
# SkinLens AI — Skin Disease Detection, Diagnosis & Product Recommendation Platform

> **SkinLens AI** is an advanced decision-support application connecting vision deep learning, clinical Random Forest models, market product classifiers, and an interactive React web frontend.

---

## 📚 Technical Documentation & Methodology

Complete project documentation is divided into two comprehensive guides:

1. 🔬 **[PROJECT_DEVELOPMENT_METHODOLOGY.md](file:///c:/Users/HP/Documents/Assignments/20-08-2026%20Skin%20Deseas/SkinLens_AI/PROJECT_DEVELOPMENT_METHODOLOGY.md)**  
   *Covers the ML Software Development Life Cycle (ML-SDLC), Human-in-the-Loop engineering principles, data pipeline design, training/validation methodologies, dual-DB failover architecture, and QA strategy.*

2. 🧠 **[AI_MODELS_AND_APP_DOCUMENTATION.md](file:///c:/Users/HP/Documents/Assignments/20-08-2026%20Skin%20Deseas/SkinLens_AI/AI_MODELS_AND_APP_DOCUMENTATION.md)**  
   *Covers AI model architectures (YOLOv8, Random Forest, Product Classifier), accuracy metrics, REST API endpoints, database schemas, and application integration flow.*

---

## 🚀 Quick Start Guide

### 1. Run Flask Backend Server
```bash
cd backend
python app.py
```
* Backend starts at `http://127.0.0.1:5000` with automatic MySQL / SQLite database initialization.

### 2. Run React + Vite Frontend
```bash
cd frontend
npm run dev
```
* Frontend starts at `http://localhost:5173`.

---

## 🤖 Standalone CLI Inference Scripts

Run models independently from the command line:

* **Model 1 (SkinLens Vision YOLOv8):**
  ```bash
  python skinlens_1.0/standalone_inference.py --image skinlens_1.0/0_0.jpg
  ```

* **Model 2 (Treatment Random Forest):**
  ```bash
  python treatment_1.0/standalone_inference.py --category "Basal Cell Carcinoma (BCC)" --location "Nose"
  ```

* **Model 3 (Products Classifier & Matcher):**
  ```bash
  python products_1.0/standalone_inference.py --medicine "Imiquimod" --ingredients "Imiquimod (50mg/g)" --category "Basal Cell Carcinoma (BCC)"
  ```
>>>>>>> 750d379 (final project uploaded)
=======
# SkinLens-application-
Final-year project: An AI-powered system for skin disease detection, clinical decision support, and skincare product recommendations.
>>>>>>> 956173499b724c94884a70e5da085fe3f060b8cc
