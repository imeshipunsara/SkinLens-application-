import os
import sys
import cv2
from ultralytics import YOLO

# Clean disease category map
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

def run_inference(image_path: str, model_path: str = "best.pt", conf_threshold: float = 0.25):
    # Resolve relative paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    if not os.path.isabs(model_path):
        model_path = os.path.join(base_dir, model_path)

    if not os.path.isabs(image_path):
        image_path = os.path.join(base_dir, image_path)

    if not os.path.exists(image_path):
        print(f"[Error] Image file not found: {image_path}")
        return

    if not os.path.exists(model_path):
        print(f"[Error] Model weights not found: {model_path}")
        return

    print(f"Loading YOLO Model from {model_path}...")
    model = YOLO(model_path)

    print(f"Running inference on: {image_path}")
    results = model.predict(source=image_path, conf=conf_threshold)[0]

    # Extract Category & Confidence
    top_category = "Unknown"
    confidence = 0.0

    if hasattr(results, 'probs') and results.probs is not None:
        probs = results.probs
        top_idx = int(probs.top1)
        raw_name = model.names[top_idx]
        top_category = DISEASE_CATEGORY_MAP.get(raw_name, raw_name)
        confidence = float(probs.top1conf) * 100.0
    elif hasattr(results, 'boxes') and len(results.boxes) > 0:
        box = results.boxes[0]
        cls_idx = int(box.cls[0])
        raw_name = model.names[cls_idx]
        top_category = DISEASE_CATEGORY_MAP.get(raw_name, raw_name)
        confidence = float(box.conf[0]) * 100.0

    print("=" * 60)
    print("         SKINLENS AI DETECTION RESULT         ")
    print("=" * 60)
    print(f"Detected Category : {top_category}")
    print(f"Confidence Score  : {confidence:.2f}%")
    print("-" * 60)

    # Plot Annotated Image Frame
    annotated_frame = results.plot()

    # Save output image
    output_dir = os.path.join(base_dir, "output")
    os.makedirs(output_dir, exist_ok=True)
    save_path = os.path.join(output_dir, f"detected_{os.path.basename(image_path)}")
    cv2.imwrite(save_path, annotated_frame)
    print(f"Annotated result saved to: {save_path}")

    # Try displaying popup window if desktop GUI is supported
    try:
        window_name = f"SkinLens AI: {top_category} ({confidence:.1f}%)"
        cv2.imshow(window_name, annotated_frame)
        print("Displaying popup window. Press any key to close.")
        cv2.waitKey(0)
        cv2.destroyAllWindows()
    except Exception as e:
        print(f"[Info] GUI popup skipped ({e}). Visual output saved to file.")

if __name__ == "__main__":
    # Check if image path provided via command line argument
    if len(sys.argv) > 1:
        IMAGE_PATH = sys.argv[1]
    else:
        IMAGE_PATH = r"C:\Users\HP\Documents\Assignments\20-08-2026 Skin Deseas\test\3_1.jpg"

    MODEL_PATH = "best.pt"
    run_inference(image_path=IMAGE_PATH, model_path=MODEL_PATH, conf_threshold=0.3)