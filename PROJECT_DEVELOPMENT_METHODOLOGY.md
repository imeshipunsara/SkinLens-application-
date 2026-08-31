# SkinLens AI — Project Development Methodology

## Executive Summary

The development of **SkinLens AI** followed a structured, multi-phase **Agile Machine Learning Software Development Life Cycle (ML-SDLC)**. The project addresses the complexity of dermatological diagnosis by engineering a **Human-in-the-Loop Multi-Tier AI System**, combining vision deep learning, supervised machine learning, natural language feature processing, and resilient web microservices.

---

## 1. System Engineering Philosophy & Conceptual Framework

### 1.1 The Human-in-the-Loop (HITL) Medical Design Principle
Fully automated medical diagnostic systems carry inherent risks of misclassification due to lighting variations, camera artifacting, or clinical ambiguity. To mitigate these risks, **SkinLens AI** implements a **Human-in-the-Loop architectural paradigm**:

```
[Phase 1: Computer Vision]   ---> [Phase 2: Human Verification] ---> [Phase 3: Clinical & Product AI]
YOLOv8 Image Scan                 Medical User / Clinician            Subtype Random Forest &
Initial Prediction (88.4% Top-1)  Confirms/Corrects Category +        Market Recommendation
                                  Adds Context (Age, Location,        (Rx/OTC Classifier + Score
                                  Symptoms, Severity)                 Matching)
```

This ensures that downstream diagnostic predictions (Model 2) and pharmaceutical recommendations (Model 3) rely on verified, context-enriched input rather than raw vision output alone.

---

## 2. Phase-by-Phase Development Methodology

### Phase 1: Problem Formulation & Requirement Analysis
1. **Clinical Need Identification:** Dermatological conditions range from benign keratoses to malignant melanomas and complex inflammatory eczema. Diagnosing these requires a multi-stage process: initial visual triage $\rightarrow$ clinical history taking $\rightarrow$ subtype identification $\rightarrow$ therapeutic selection $\rightarrow$ market drug availability check.
2. **System Requirement Specification:**
   * **Multi-Modal Data Pipeline:** Process both visual pixel data and structured/unstructured clinical metadata.
   * **Real-time Performance:** Low-latency image classification (< 1.5 seconds per scan).
   * **Database Resiliency:** Dual-engine architecture supporting enterprise MySQL and local SQLite failover.
   * **Modular Autonomy:** Each AI model must operate both within the Flask API network and as an independent standalone CLI script.

---

### Phase 2: Data Engineering & Preprocessing Methodology

#### 2.1 Vision Dataset Engineering (Model 1: SkinLens 1.0)
* **Dataset Organization:** Structured into 10 primary disease categories across image folders:
  1. Eczema
  2. Melanoma
  3. Atopic Dermatitis
  4. Basal Cell Carcinoma (BCC)
  5. Melanocytic Nevi (NV)
  6. Benign Keratosis-like Lesions (BKL)
  7. Psoriasis, Lichen Planus & related conditions
  8. Seborrheic Keratoses & Benign Tumors
  9. Tinea / Fungal Infections
  10. Viral Infections (Warts, Molluscum)
* **Image Preprocessing & Augmentation Strategy:**
  * Standardized input resolution to $224 \times 224 \times 3$ pixels.
  * Spatial & Color space transformations: Mosaic (1.0 ratio), RandAugment, Random Erasing (0.4), Translation (0.1), and Horizontal Flip (0.5).
  * Data Normalization & FP16 Automatic Mixed Precision (AMP) formatting to accelerate GPU training throughput.

#### 2.2 Tabular & Text Dataset Curation (Model 2 & Model 3)
* **Clinical Dataset (`skin_diseases_dataset.csv`):** Curated 52 specific sub-diagnoses mapped to verified dermatological treatment guidelines, active pharmacological ingredients, and clinical care notes.
* **Commercial Product Dataset (`market_dermatology_products.csv`):** Comprehensive market database detailing product SKUs, brand names, generic formulations, active ingredient concentrations, package sizes, price points in USD, and prescription statuses (`Rx` vs. `OTC`).

---

### Phase 3: Model Architecture Selection, Training & Evaluation

```
                      +----------------------------------+
                      |   Multi-Model AI Training Flow   |
                      +----------------------------------+
                                       |
       +-------------------------------+-------------------------------+
       |                               |                               |
       v                               v                               v
+-----------------------+   +-----------------------+   +-----------------------+
|  Model 1: Vision AI   |   |  Model 2: Treatment   |   |  Model 3: Product AI  |
|  YOLOv8m-cls (PyTorch)|   |  Random Forest (150t) |   |  Scikit-Learn Pipeline|
|  - Transfer Learning  |   |  - TF-IDF Vectorizer  |   |  - Text Classification|
|  - FP16 Mixed Prec.   |   |  - One-Hot Encoder    |   |  - Multi-Attr Matcher |
|  - Top-1: 88.41%      |   |  - 52 Subtype Classes |   |  - Rx/OTC Status      |
+-----------------------+   +-----------------------+   +-----------------------+
```

#### 3.1 Model 1 (SkinLens Vision YOLOv8)
* **Model Selection:** Selected `YOLOv8m-cls` for its optimal speed-to-accuracy trade-off compared to ResNet-50 and EfficientNet.
* **Training Methodology:** 
  * Transfer learning starting from pre-trained ImageNet weights.
  * Optimization over 25 epochs using AdamW/SGD auto-optimizer with warmup learning rate schedules (`lr0 = 0.01`, warmup epochs = 3.0).
* **Validation Methodology:** Evaluated top-1 and top-5 accuracy over validation splits:
  $$\text{Top-1 Accuracy} = 88.41\%, \quad \text{Top-5 Accuracy} = 99.63\%, \quad \text{Validation Loss} = 0.495$$

#### 3.2 Model 2 (Treatment & Subtype Diagnosis Model)
* **Model Selection:** Ensemble `RandomForestClassifier` (`n_estimators=150`, `max_depth=25`) chosen for robustness against overfitting in high-dimensional text-tabular spaces.
* **Feature Pipeline Construction (`ColumnTransformer`):**
  * `TfidfVectorizer` applied to concatenated symptom text strings (`Key_Symptoms` + `Disease_Category`).
  * `OneHotEncoder` applied to categorical features (`Affected_Body_Location`, `Severity_Level`).
  * `StandardScaler` applied to numerical patient demographics (`Patient_Age`).
* **Validation Methodology:** Multi-class classification report generated across 52 classes (`model_validation_metrics.json`), calculating per-class Precision, Recall, and F1-Scores.

#### 3.3 Model 3 (Dermatology Market Product Model)
* **Model Selection:** Hybrid approach combining a Scikit-Learn Pipeline classifier for Rx/OTC prediction with an information-retrieval scoring algorithm for product catalog lookup.
* **Scoring Methodology:**
  $$\text{Score}(R) = 5 \cdot \mathbb{I}(C_{\text{verified}} \subseteq R_{\text{category}}) + 2 \sum_{w \in W} \mathbb{I}(w \in R_{\text{text}})$$
  where $W$ is the set of active ingredient and drug keywords, and $R$ represents candidate product rows.

---

### Phase 4: Microservice & API Architecture Development

* **Framework Choice:** Python Flask REST API due to native integration with PyTorch (`ultralytics`), Scikit-Learn, OpenCV, and Pandas.
* **Database Resiliency Strategy:** Developed a zero-downtime database manager (`init_db()` in `backend/app.py`):
  1. Tries establishing connection to remote/local MySQL database via `pymysql`.
  2. If MySQL connection fails or is inactive, automatically fails over to an embedded SQLite database (`skinlense_ai.db`), initializing table schemas (`admin_users`, `user_identities`, `disease_detections`) seamlessly.
* **Authentication Security Methodology:** Password fields for admin users are encrypted using Werkzeug security functions (`generate_password_hash` with Scrypt/PBKDF2 algorithms), protecting dashboard access.

---

### Phase 5: Frontend Design & UI/UX Development

* **Framework & Tooling:** React 19 + Vite 8 for fast Hot Module Replacement (HMR) and optimized bundle generation.
* **Design System & Styling:** Vanilla CSS3 design system with CSS custom properties (variables), Glassmorphism backdrop filters, custom animated gradients, and dark mode styling.
* **User Workflow Layout:** Modular React components handling state transitions:
  * `CameraScan.jsx` $\rightarrow$ Interactive live webcam feed or image file upload.
  * `DetectionResult.jsx` $\rightarrow$ Vision AI output display with confidence progress bars.
  * `HumanVerificationForm.jsx` $\rightarrow$ Clinician/user verification form.
  * `ClinicalReport.jsx` $\rightarrow$ Medical report with treatment plan and clickable market products.
  * `AdminDashboard.jsx` & `AdminAuth.jsx` $\rightarrow$ Secure admin control panel with database metrics and real-time detection logs.
  * `StandaloneScriptsInfo.jsx` $\rightarrow$ In-app guidance for running backend CLI python models.

---

### Phase 6: Testing, Quality Assurance & Modular Independence

To ensure software robustness, the development methodology enforced **Modular Independence**:
1. **Integrated Web Pipeline:** Fully integrated flow executed via REST endpoints (`/api/scan`, `/api/verify-and-diagnose`).
2. **Standalone CLI Inference Scripts:** Each model directory contains an isolated script (`standalone_inference.py`) with zero web framework dependencies. This allows data scientists to test, re-evaluate, or deploy models individually without spinning up the Flask API or React frontend.

---

## 3. Methodological Summary Table

| Phase | Core Objective | Key Technologies / Artifacts | Key Deliverable / Result |
| :--- | :--- | :--- | :--- |
| **1. Analysis** | Requirement definition & HITL design | System specification docs | 3-Tier HITL architecture concept |
| **2. Data Eng.** | Dataset preparation & augmentation | PyTorch transforms, Pandas, OpenCV | $224 \times 224$ images & 52-diagnosis CSVs |
| **3. Training** | Model training & hyperparameter tuning | YOLOv8m-cls, Random Forest, TF-IDF | 88.41% Vision Top-1; 99.63% Top-5 |
| **4. Backend** | REST API & DB resilience | Flask, PyMySQL, SQLite, Werkzeug | Dual-DB failover REST backend (`app.py`) |
| **5. Frontend** | Responsive UI & clinical dashboard | React 19, Vite 8, Glassmorphism CSS | Interactive single-page web app |
| **6. Testing** | QA & CLI standalone inference | `standalone_inference.py` scripts | Verified modular autonomous inference |
