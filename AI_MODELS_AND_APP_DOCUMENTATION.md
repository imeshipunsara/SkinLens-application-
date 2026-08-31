# SkinLens AI — Comprehensive AI Models & Application Technical Documentation

## Executive Summary

**SkinLens AI** is an end-to-end medical dermatology decision support platform that combines computer vision deep learning, supervised machine learning, and NLP-driven product matching with a modern web interface and resilient database backends. 

The platform operates a **3-Tier Sequential AI Pipeline**:
1. **Model 1: SkinLens 1.0 (Vision AI)** — Detects and classifies 10 primary skin disease categories from image scans using YOLOv8.
2. **Model 2: Treatment 1.0 (Subtype & Clinical AI)** — Predicts 52 specific sub-diagnoses, first-line treatments, and active ingredients based on vision output combined with demographic and symptom inputs using Random Forest & TF-IDF vectorization.
3. **Model 3: Products 1.0 (Market & Rx AI)** — Classifies prescription (Rx) vs. Over-the-Counter (OTC) status and matches optimal market dermatology products from a commercial repository.

---

## 1. System Architecture & Workflow

### 1.1 End-to-End Diagnostic Pipeline Workflow

```
 +------------------------+
 |  1. Image Capture /    |
 |     Upload (React UI)  |
 +-----------+------------+
             |
             v
 +------------------------+      +-----------------------------------------+
 | 2. POST /api/scan      | ---> | Model 1: SkinLens 1.0 (YOLOv8m-cls)     |
 |    Image Processing    |      | - Predicts Primary Category             |
 +-----------+------------+      | - Generates Probability Matrix          |
             |                   | - Outputs Annotated Frame (OpenCV)      |
             v                   +-----------------------------------------+
 +------------------------+
 | 3. Human Verification  |
 |    & Clinical Inputs   | (User verifies/corrects category + inputs age,
 +-----------+------------+  location, severity, and text symptoms)
             |
             v
 +------------------------+      +-----------------------------------------+
 | 4. POST                | ---> | Model 2: Treatment 1.0 (Random Forest)  |
 |    /api/verify-and-   |      | - Predicts Top-3 Subtype Diagnoses      |
 |    diagnose            |      | - Retrieves Treatment & Active Drug     |
 +-----------+------------+      +-----------------------------------------+
             |                                     |
             |                                     v
             |                   +-----------------------------------------+
             |                   | Model 3: Products 1.0 (RF + Matching)   |
             |                   | - Predicts Rx vs. OTC Status            |
             |                   | - Weighted Score Matching on Market CSV |
             |                   +-----------------------------------------+
             v
 +------------------------+      +-----------------------------------------+
 | 5. Database            | ---> | 6. Clinical & Product Dashboard         |
 |    Persistence         |      |    (React Frontend Component)           |
 |    (MySQL / SQLite)    |      +-----------------------------------------+
 +------------------------+
```

---

## 2. Deep Dive: AI Models Architecture & Performance

### 2.1 Model 1: SkinLens 1.0 (Vision Image Classifier)

* **Architecture:** `YOLOv8m-cls` (Ultralytics YOLOv8 Medium Image Classification Model)
* **Model Weight File:** `skinlens_1.0/best.pt` (31.7 MB)
* **Input Resolution:** $224 \times 224 \times 3$ pixels (RGB / BGR)
* **Target Classes (10 Primary Categories):**
  1. Eczema
  2. Melanoma
  3. Atopic Dermatitis
  4. Basal Cell Carcinoma (BCC)
  5. Melanocytic Nevi (NV)
  6. Benign Keratosis-like Lesions (BKL)
  7. Psoriasis, Lichen Planus, and related conditions
  8. Seborrheic Keratoses and other Benign Tumors
  9. Tinea Ringworm, Candidiasis, and other Fungal Infections
  10. Warts, Molluscum, and other Viral Infections

#### Training Hyperparameters (`skinlens_1.0/args.yaml`)
| Parameter | Value | Description |
| :--- | :--- | :--- |
| **Base Model** | `yolov8m-cls.pt` | Transfer learning pre-trained weights |
| **Epochs** | 25 | Full training passes over dataset |
| **Batch Size** | 32 | Mini-batch sample count |
| **Image Size (`imgsz`)** | 224 | Resized square input dimensions |
| **Initial Learning Rate (`lr0`)** | 0.01 | Starting learning rate |
| **Optimizer** | Auto (AdamW / SGD) | Automatic optimizer selection |
| **Precision** | AMP (FP16) | Automatic Mixed Precision |
| **Data Augmentations** | Mosaic (1.0), RandAugment, Erasing (0.4), Translate (0.1), FlipLR (0.5) | Spatial and color space augmentations |

#### Validation Accuracy & Metrics (`skinlens_1.0/results.csv`)
* **Top-1 Accuracy:** **88.41%** (`0.88406`)
* **Top-5 Accuracy:** **99.63%** (`0.99632`)
* **Final Validation Loss:** `0.49502`
* **Training History Overview:**
  * Epoch 1: Top-1 = 74.00% | Top-5 = 98.64% | Val Loss = 0.6918
  * Epoch 10: Top-1 = 85.24% | Top-5 = 99.60% | Val Loss = 0.4406
  * Epoch 25: Top-1 = **88.41%** | Top-5 = **99.63%** | Val Loss = 0.4950

---

### 2.2 Model 2: Treatment 1.0 (Subtype & Clinical Care Model)

* **Algorithm:** `RandomForestClassifier` (Scikit-Learn) with `ColumnTransformer` (TF-IDF Vectorizer + OneHotEncoder + StandardScaler)
* **Model Artifacts:**
  * `treatment_1.0/random_forest_skin_model.pkl` (110.0 MB) — Trained RF Model (`n_estimators=150`, `max_depth=25`)
  * `treatment_1.0/feature_preprocessor.pkl` (15.8 KB) — TF-IDF and One-Hot preprocessor pipeline
  * `treatment_1.0/label_encoder.pkl` (1.9 KB) — Target class string encoder
  * `treatment_1.0/skin_diseases_dataset.csv` (30.8 MB) — Clinical knowledge database mapping 52 sub-diagnoses to treatments

#### Feature Matrix
* **Categorical Features:** `Disease_Category`, `Affected_Body_Location`, `Severity_Level`
* **Numerical Features:** `Patient_Age`
* **Textual Feature:** `Key_Symptoms` + `combined_text` (TF-IDF vector representation)

#### Model Output
* **Top-3 Subtype Diagnoses** with individual confidence percentages.
* **Evidence-Based Medical Recommendations:**
  * **First-Line Treatment:** e.g., *Compression Therapy & Venous Support*, *Topical Corticosteroid Therapy*
  * **Prescribed Medicine:** e.g., *Triamcinolone Acetonide 0.1% Cream*, *Imiquimod 5% Cream*
  * **Active Ingredients:** e.g., *Triamcinolone Acetonide*, *Imiquimod*
  * **Clinical Care Notes:** Specific instructions regarding dosage, application, or specialist referral.

#### Validation Metrics (`treatment_1.0/model_validation_metrics.json`)
* **Total Evaluated Subtype Classes:** 52 granular clinical diagnoses
* **Overall Accuracy:** `21.08%` across 1,020 unseen test samples (reflecting the complexity of 52-class granular classification from text/symptom metadata).
* **Sample Subtype Class Metrics:**
  * **Superficial Spreading Melanoma:** Precision: `0.4737`, Recall: `0.3333`, F1-Score: `0.3913`
  * **Seborrheic Keratosis:** Precision: `0.4118`, Recall: `0.3043`, F1-Score: `0.3500`
  * **Stasis Dermatitis:** Precision: `0.3500`, Recall: `0.3333`, F1-Score: `0.3415`
  * **Epidermoid Cyst:** Precision: `0.3182`, Recall: `0.3889`, F1-Score: `0.3500`

---

### 2.3 Model 3: Products 1.0 (Dermatology Market Classifier & Recommendation Engine)

* **Algorithm:** Multi-stage hybrid system combining Scikit-Learn Pipeline Classifier + Weighted Multi-Attribute Information Retrieval Matcher.
* **Model Artifacts:**
  * `products_1.0/dermatology_product_classifier.joblib` (280 KB) — Binary Rx/OTC classifier
  * `products_1.0/market_dermatology_products.csv` (1.41 MB) — Commercial product catalog

#### Stage A: Rx vs. OTC Classification
Predicts whether the required drug therapy requires a medical prescription:
$$\text{Status} = \begin{cases} \text{Prescription (Rx Required)} & \text{if } P(\text{Rx}) \ge 0.5 \\ \text{Over-the-Counter (OTC)} & \text{if } P(\text{Rx}) < 0.5 \end{cases}$$

#### Stage B: Weighted Product Matching Engine
Queries `market_dermatology_products.csv` using a dynamic scoring function:
$$\text{Score} = 5 \times \mathbb{I}(\text{Target Category Match}) + 2 \sum_{k \in \text{Keywords}} \mathbb{I}(k \in \text{Product Description})$$

* **Product Attributes Output:** Brand Name, Generic Name, Active Ingredients, Dosage Form, Strength, Package Size, Approx Price (USD), Prescription Status, Manufacturer, Country of Origin, Stock Availability.

---

## 3. Technology Stack

### 3.1 Backend Architecture
* **Language & Framework:** Python 3.10+, Flask 3.0+
* **CORS & Middleware:** `flask-cors` for cross-origin React communication
* **Security & Auth:** `werkzeug.security` (Scrypt / PBKDF2 password hashing) for Admin authentication
* **Computer Vision:** `ultralytics` (YOLOv8), `opencv-python` (`cv2`) for bounding box rendering and image processing
* **Data Science & ML Stack:** `scikit-learn`, `pandas`, `numpy`, `joblib`, `scipy`

### 3.2 Database Tier
* **Primary Database:** MySQL 8.0 (`pymysql` driver)
* **Automatic Failover:** Local SQLite3 database (`skinlense_ai.db`) seamlessly created if MySQL is unavailable
* **Database Schema (`schema.sql`):**
  * `admin_users`: Encrypted credentials, role-based access (`SuperAdmin`, `Admin`)
  * `user_identities`: Tracks user scan volume and activity by email
  * `disease_detections`: Full session log (vision output, user verification, subtype diagnosis, treatments, and product matches JSON)
  * `v_admin_detection_stats`: SQL view for real-time analytics aggregation

### 3.3 Frontend Stack
* **Framework:** React 19 built with Vite 8
* **Styling System:** Modular Vanilla CSS with CSS variables, Glassmorphism design elements, CSS keyframe animations, and dark/light responsive themes
* **Icons:** FontAwesome 7 (`@fortawesome/fontawesome-free`)
* **State Management & Routing:** Single-page view state manager supporting interactive camera capture, vision results, verification forms, medical reports, and admin management dashboards.

---

## 4. REST API Endpoint Reference

| Endpoint | Method | Description | Request Payload | Response Payload |
| :--- | :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | System health check & AI models status | None | Models loaded boolean status, DB type |
| `/api/scan` | `POST` | Processes uploaded image through Model 1 | `multipart/form-data` (`image`) | `scan_id`, `detected_category`, `confidence`, `probabilities`, image URLs |
| `/api/verify-and-diagnose` | `POST` | Executes Model 2 & Model 3 pipeline and persists session | `JSON`: `email`, `verified_category`, `body_location`, `severity`, `symptoms`, `patient_age`, `scan_id` | Full diagnostic report with vision, subtype, treatments, and matched products |
| `/api/admin/login` | `POST` | Authenticates admin user | `JSON`: `username`, `password` | Admin profile & session token |
| `/api/admin/signup` | `POST` | Registers new admin | `JSON`: `username`, `email`, `password`, `full_name` | Registration status |
| `/api/admin/stats` | `GET` | Analytics metrics for dashboard | Headers: `Authorization` | Total scans, users, disease distribution, recent scans |
| `/api/admin/detections` | `GET` | Fetches historical scan records | Headers: `Authorization` | Array of scan records |

---

## 5. Standalone Execution of AI Models (CLI)

All three AI models contain independent CLI inference scripts for offline testing, batch evaluations, or backend bypass:

### 5.1 Model 1 Standalone Inference
```bash
python skinlens_1.0/standalone_inference.py --image skinlens_1.0/0_0.jpg
```
* **Output:** Logs detected disease category, top-1 confidence score, full 10-class probability breakdown, and saves an annotated output image frame to `output/detected_0_0.jpg`.

### 5.2 Model 2 Standalone Inference
```bash
python treatment_1.0/standalone_inference.py --category "Basal Cell Carcinoma (BCC)" --location "Nose" --symptoms "Pearly translucent papule with telangiectasia" --severity "Moderate" --age 50
```
* **Output:** Displays top-3 predicted subtype diagnoses with confidence scores and recommended therapeutic management (first-line treatment, prescribed medicine, active ingredients, clinical notes).

### 5.3 Model 3 Standalone Inference
```bash
python products_1.0/standalone_inference.py --medicine "Imiquimod" --ingredients "Imiquimod (50mg/g)" --category "Basal Cell Carcinoma (BCC)"
```
* **Output:** Displays predicted prescription status (Rx vs. OTC) and lists top matching commercial dermatology market products with pricing, manufacturers, and stock availability.

---

## 6. Model File Directory Structure

```
SkinLens_AI/
├── backend/
│   ├── app.py                      # Core Flask REST server & model pipeline manager
│   ├── requirements.txt            # Backend dependencies
│   └── skinlense_ai.db             # Resilient SQLite fallback DB
├── frontend/
│   ├── package.json                # Frontend dependencies (React 19, Vite 8)
│   └── src/
│       ├── App.jsx                 # React root component & view switcher
│       └── components/             # UI Components (CameraScan, ClinicalReport, AdminDashboard, etc.)
├── skinlens_1.0/
│   ├── best.pt                     # Model 1 YOLOv8 weights (31.7 MB)
│   ├── args.yaml                   # Model 1 training configuration & hyperparams
│   ├── results.csv                 # Model 1 epoch performance log
│   └── standalone_inference.py     # Model 1 standalone script
├── treatment_1.0/
│   ├── random_forest_skin_model.pkl# Model 2 Random Forest classifier (110 MB)
│   ├── feature_preprocessor.pkl    # Model 2 TF-IDF & One-Hot preprocessor
│   ├── label_encoder.pkl           # Model 2 label encoder
│   ├── skin_diseases_dataset.csv   # Model 2 clinical dataset (30.8 MB)
│   ├── model_validation_metrics.json # Model 2 detailed validation report
│   └── standalone_inference.py     # Model 2 standalone script
├── products_1.0/
│   ├── dermatology_product_classifier.joblib # Model 3 Rx/OTC classifier
│   ├── market_dermatology_products.csv        # Commercial market product dataset
│   └── standalone_inference.py                # Model 3 standalone script
└── schema.sql                      # Production MySQL database schema
```
