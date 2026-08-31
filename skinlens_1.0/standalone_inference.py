"""
SkinLens_AI - Model 1 Standalone Inference Script
Skin Disease Image Detection & Classification (YOLOv8)
"""

import os
import sys
import argparse
from ultralytics import YOLO

# Clean disease category names map
DISEASE_CATEGORY_MAP = {
    '10__Warts_Molluscum_and_other_Viral_Infections___2103': 'Warts, Molluscum and other Viral Infections',
    '1__Eczema_1677': 'Eczema',
    '2__Melanoma_15_75k': 'Melanoma',
    '3__Atopic_Dermatitis___1_25k': 'Atopic Dermatitis',
    '4__Basal_Cell_Carcinoma__BCC__3323': 'Basal Cell Carcinoma (BCC)',
    '5__Melanocytic_Nevi__NV____7970': 'Melanocytic Nevi (NV)',
    '6__Benign_Keratosis_like_Lesions__BKL__2624': 'Benign Keratosis-like Lesions (BKL)',
    '7__Psoriasis_pictures_Lichen_Planus_and_related_diseases___2k': 'Psoriasis, Lichen Planus and related conditions',
    '8__Seborrheic_Keratoses_and_other_Benign_Tumors___1_8k': 'Seborrheic Keratoses and other Benign Tumors',
    '9__Tinea_Ringworm_Candidiasis_and_other_Fungal_Infections___1_7k': 'Tinea Ringworm Candidiasis and other Fungal Infections'
}

def clean_category_name(raw_name: str) -> str:
    return DISEASE_CATEGORY_MAP.get(raw_name, raw_name)

def run_skinlens_inference(image_path: str, model_path: str = None, save_annotated: bool = True, output_dir: str = "output"):
    if model_path is None:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        model_path = os.path.join(base_dir, "best.pt")

    if not os.path.exists(image_path):
        print(f"[Error] Image path not found: {image_path}")
        return None

    if not os.path.exists(model_path):
        print(f"[Error] Model path not found: {model_path}")
        return None

    print(f"Loading SkinLens YOLOv8 Model from {model_path}...")
    model = YOLO(model_path)

    print(f"Running inference on image: {image_path}")
    results = model.predict(source=image_path, conf=0.1)[0]

    top_category = "Unknown"
    confidence = 0.0
    probs_dict = {}

    if hasattr(results, 'probs') and results.probs is not None:
        probs = results.probs
        top_idx = int(probs.top1)
        raw_top_name = model.names[top_idx]
        top_category = clean_category_name(raw_top_name)
        confidence = float(probs.top1conf) * 100.0

        for idx, conf in enumerate(probs.data):
            raw_name = model.names[idx]
            clean_name = clean_category_name(raw_name)
            probs_dict[clean_name] = round(float(conf) * 100.0, 2)
    elif hasattr(results, 'boxes') and len(results.boxes) > 0:
        box = results.boxes[0]
        cls_idx = int(box.cls[0])
        raw_top_name = model.names[cls_idx]
        top_category = clean_category_name(raw_top_name)
        confidence = float(box.conf[0]) * 100.0

    print("=" * 60)
    print("      SKINLENS AI (MODEL 1) DETECTION RESULT      ")
    print("=" * 60)
    print(f"Detected Category : {top_category}")
    print(f"Confidence Score  : {confidence:.2f}%")
    if probs_dict:
        print("\nAll Category Probabilities:")
        for cat, score in sorted(probs_dict.items(), key=lambda x: x[1], reverse=True):
            print(f"  - {cat:<50}: {score:.2f}%")

    annotated_path = None
    if save_annotated:
        os.makedirs(output_dir, exist_ok=True)
        annotated_frame = results.plot()
        import cv2
        filename = f"detected_{os.path.basename(image_path)}"
        annotated_path = os.path.join(output_dir, filename)
        cv2.imwrite(annotated_path, annotated_frame)
        print(f"\nAnnotated result saved to: {annotated_path}")

    return {
        "detected_category": top_category,
        "confidence": confidence,
        "probabilities": probs_dict,
        "annotated_image_path": annotated_path
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="SkinLens AI Image Inference")
    parser.add_argument("--image", type=str, default="0_0.jpg", help="Path to skin image")
    parser.add_argument("--model", type=str, default=None, help="Path to best.pt weights")
    args = parser.parse_args()

    base_dir = os.path.dirname(os.path.abspath(__file__))
    img = args.image
    if not os.path.isabs(img):
        img = os.path.join(base_dir, img)

    run_skinlens_inference(image_path=img, model_path=args.model)
