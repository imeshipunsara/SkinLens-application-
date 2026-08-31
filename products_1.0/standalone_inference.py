"""
SkinLense_AI - Model 3 Standalone Inference Script
Dermatology Product Classifier & Market Product Recommendation Model
"""

import os
import sys
import argparse
import pandas as pd
import joblib

def run_products_inference(
    prescribed_medicine: str = "Imiquimod",
    active_ingredients: str = "Imiquimod (50mg/g)",
    disease_category: str = "Basal Cell Carcinoma (BCC)",
    model_dir: str = None
):
    if model_dir is None:
        model_dir = os.path.dirname(os.path.abspath(__file__))

    classifier_path = os.path.join(model_dir, "dermatology_product_classifier.joblib")
    csv_path = os.path.join(model_dir, "market_dermatology_products.csv")

    if not os.path.exists(classifier_path):
        print(f"[Error] Classifier path not found: {classifier_path}")
        return None

    if not os.path.exists(csv_path):
        print(f"[Error] Products CSV path not found: {csv_path}")
        return None

    pipeline = joblib.load(classifier_path)
    products_df = pd.read_csv(csv_path)

    # 1. Product Rx/OTC Classification Prediction
    sample_input = pd.DataFrame([{
        'combined_text': f"{prescribed_medicine} {active_ingredients} {disease_category}",
        'Dosage_Form': 'Cream',
        'Package_Size': '30g Tube',
        'Manufacturer': 'DermLab Inc.',
        'Country_of_Origin': 'USA',
        'Approx_Price_USD': 25.0
    }])

    pred_rx = pipeline.predict(sample_input)[0]
    rx_status = "Prescription (Rx Required)" if pred_rx == 1 else "Over-the-Counter (OTC)"

    # 2. Product Matching Logic against market_dermatology_products.csv
    keywords = [k.strip().lower() for k in (prescribed_medicine + " " + active_ingredients).split() if len(k.strip()) > 3]

    def match_score(row):
        score = 0
        text = (str(row['Brand_Name']) + " " + str(row['Generic_Name']) + " " + str(row['Active_Ingredients']) + " " + str(row['Target_Condition_Indication'])).lower()
        if disease_category.lower() in str(row['Target_Disease_Category']).lower():
            score += 5
        for kw in keywords:
            if kw in text:
                score += 2
        return score

    products_df['score'] = products_df.apply(match_score, axis=1)
    matched_products = products_df[products_df['score'] > 0].sort_values(by='score', ascending=False).head(5)

    if matched_products.empty:
        # Fallback by Target_Disease_Category
        matched_products = products_df[products_df['Target_Disease_Category'].str.contains(disease_category[:10], case=False, na=False)].head(5)

    products_list = []
    for _, row in matched_products.iterrows():
        products_list.append({
            "sku_id": str(row['Product_SKU_ID']),
            "brand_name": str(row['Brand_Name']),
            "generic_name": str(row['Generic_Name']),
            "active_ingredients": str(row['Active_Ingredients']),
            "dosage_form": str(row['Dosage_Form']),
            "strength": str(row['Strength_Concentration']),
            "package_size": str(row['Package_Size']),
            "prescription_status": str(row['Prescription_Status']),
            "manufacturer": str(row['Manufacturer']),
            "approx_price_usd": float(row['Approx_Price_USD']),
            "stock_availability": str(row['Stock_Availability']),
            "country": str(row['Country_of_Origin'])
        })

    print("=" * 65)
    print("      DERMATOLOGY MARKET PRODUCTS REPORT (MODEL 3)      ")
    print("=" * 65)
    print(f"Target Disease Category : {disease_category}")
    print(f"Prescribed Medicine     : {prescribed_medicine}")
    print(f"Active Ingredient(s)    : {active_ingredients}")
    print(f"Predicted Classification: {rx_status}")
    print("-" * 65)
    print(f"RECOMMENDED DERMATOLOGY MARKET PRODUCTS ({len(products_list)} found):")
    for i, prod in enumerate(products_list, 1):
        print(f"\n[{i}] {prod['brand_name']} ({prod['generic_name']})")
        print(f"    - Active Ingredients: {prod['active_ingredients']}")
        print(f"    - Form & Strength   : {prod['dosage_form']} | {prod['strength']} | {prod['package_size']}")
        print(f"    - Price & Status    : ${prod['approx_price_usd']:.2f} USD | Status: {prod['prescription_status']}")
        print(f"    - Manufacturer      : {prod['manufacturer']} ({prod['country']})")

    return {
        "disease_category": disease_category,
        "prescribed_medicine": prescribed_medicine,
        "active_ingredients": active_ingredients,
        "predicted_status": rx_status,
        "matched_products": products_list
    }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Dermatology Products Model Inference")
    parser.add_argument("--medicine", type=str, default="Imiquimod", help="Prescribed Medicine")
    parser.add_argument("--ingredients", type=str, default="Imiquimod (50mg/g)", help="Active Ingredients")
    parser.add_argument("--category", type=str, default="Basal Cell Carcinoma (BCC)", help="Disease Category")
    args = parser.parse_args()

    run_products_inference(
        prescribed_medicine=args.medicine,
        active_ingredients=args.ingredients,
        disease_category=args.category
    )
