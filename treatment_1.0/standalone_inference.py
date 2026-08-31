"""
SkinLense_AI - Model 2 Standalone Inference Script
Treatment & Subtype Diagnosis AI Model (Random Forest)
"""

import os
import sys
import argparse
import pandas as pd
import numpy as np
import joblib

def run_treatment_inference(
    disease_category: str,
    body_location: str,
    symptoms: str = "Pearly translucent papule or scaling erythematous plaque",
    severity: str = "Moderate",
    age: int = 40,
    model_dir: str = None
):
    if model_dir is None:
        model_dir = os.path.dirname(os.path.abspath(__file__))

    rf_path = os.path.join(model_dir, "random_forest_skin_model.pkl")
    prep_path = os.path.join(model_dir, "feature_preprocessor.pkl")
    le_path = os.path.join(model_dir, "label_encoder.pkl")
    csv_path = os.path.join(model_dir, "skin_diseases_dataset.csv")

    for path, name in [(rf_path, "Model"), (prep_path, "Preprocessor"), (le_path, "Label Encoder"), (csv_path, "Dataset")]:
        if not os.path.exists(path):
            print(f"[Error] Required file missing: {path}")
            return None

    model = joblib.load(rf_path)
    prep = joblib.load(prep_path)
    le = joblib.load(le_path)
    dataset = pd.read_csv(csv_path)

    input_df = pd.DataFrame([{
        'Disease_Category': disease_category,
        'Affected_Body_Location': body_location,
        'Severity_Level': severity,
        'Key_Symptoms': symptoms,
        'Patient_Age': age,
        'combined_text': f"{disease_category} {body_location} {severity} {symptoms}"
    }])

    input_proc = prep.transform(input_df)
    probabilities = model.predict_proba(input_proc)[0]

    top_3_indices = np.argsort(probabilities)[::-1][:3]
    top_3_diagnoses = le.inverse_transform(top_3_indices)
    top_3_confidences = probabilities[top_3_indices] * 100.0

    primary_diagnosis = top_3_diagnoses[0]
    primary_confidence = top_3_confidences[0]

    matched = dataset[dataset['Specific_Diagnosis'] == primary_diagnosis]
    if matched.empty:
        # Fallback partial match by Disease_Category
        matched = dataset[dataset['Disease_Category'] == disease_category]

    if not matched.empty:
        first_line_treatment = str(matched['First_Line_Treatment'].iloc[0])
        prescribed_medicine = str(matched['Prescribed_Medicine'].iloc[0])
        active_ingredients = str(matched['Active_Ingredients'].iloc[0])
        clinical_notes = str(matched['Clinical_Care_Notes'].iloc[0]) if 'Clinical_Care_Notes' in matched else "Follow dermatologist guidance."
    else:
        first_line_treatment = "Consult a certified dermatologist for professional evaluation."
        prescribed_medicine = "N/A"
        active_ingredients = "N/A"
        clinical_notes = "N/A"

    print("=" * 65)
    print("     TREATMENT & SUBTYPE DIAGNOSIS REPORT (MODEL 2)     ")
    print("=" * 65)
    print(f"Input Disease Category : {disease_category}")
    print(f"Affected Body Location : {body_location}")
    print(f"Patient Demographic    : Age {age} | Severity: {severity}")
    print(f"Key Symptoms           : {symptoms}")
    print("-" * 65)
    print("TOP PREDICTED SUBTYPE DIAGNOSES:")
    for rank, (diag, conf) in enumerate(zip(top_3_diagnoses, top_3_confidences), 1):
        marker = "===>" if rank == 1 else "    "
        print(f" {marker} Rank {rank}: {diag:<42} ({conf:.2f}% confidence)")
    print("-" * 65)
    print("RECOMMENDED THERAPEUTIC MANAGEMENT:")
    print(f" * First-Line Treatment : {first_line_treatment}")
    print(f" * Prescribed Medicine  : {prescribed_medicine}")
    print(f" * Active Ingredient(s) : {active_ingredients}")
    print(f" * Clinical Care Notes  : {clinical_notes}")

    return {
        "disease_category": disease_category,
        "body_location": body_location,
        "primary_diagnosis": primary_diagnosis,
        "primary_confidence": round(primary_confidence, 2),
        "top_3_diagnoses": [
            {"diagnosis": d, "confidence": round(c, 2)} for d, c in zip(top_3_diagnoses, top_3_confidences)
        ],
        "first_line_treatment": first_line_treatment,
        "prescribed_medicine": prescribed_medicine,
        "active_ingredients": active_ingredients,
        "clinical_notes": clinical_notes
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Treatment & Subtype Diagnosis Inference")
    parser.add_argument("--category", type=str, default="Basal Cell Carcinoma (BCC)", help="Disease Category")
    parser.add_argument("--location", type=str, default="Nose", help="Body Location")
    parser.add_argument("--symptoms", type=str, default="Pearly translucent papule with telangiectasia", help="Symptoms")
    parser.add_argument("--severity", type=str, default="Moderate", help="Severity Level")
    parser.add_argument("--age", type=int, default=50, help="Patient Age")
    args = parser.parse_args()

    run_treatment_inference(
        disease_category=args.category,
        body_location=args.location,
        symptoms=args.symptoms,
        severity=args.severity,
        age=args.age
    )
