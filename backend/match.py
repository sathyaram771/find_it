from flask import Flask, request, jsonify
from sentence_transformers import SentenceTransformer
import numpy as np
from PIL import Image
import requests
import os
import math
import yaml
from io import BytesIO
from dotenv import load_dotenv
import torch
import clip
from math import radians, sin, cos, sqrt, atan2
from flask_cors import CORS
from uuid import uuid4



device = "cuda" if torch.cuda.is_available() else "cpu"
clip_model, preprocess = clip.load("ViT-B/32", device=device)

def create_match(lost_user_id, found_user_id, lost_item_id,found_item_id):
    chat_room_id = f"{lost_user_id}_{found_user_id}_{uuid4().hex[:6]}"
    match_data = {
        "lost_user_id": lost_user_id,
        "found_user_id": found_user_id,
        "chat_room_id": chat_room_id,
        "case_closed": False,
        "lost_item_id": lost_item_id,
        "found_item_id":found_item_id
    }
    response = requests.post(
        f"{SUPABASE_URL}/rest/v1/matches",
        headers={**HEADERS, "Content-Type": "application/json"},
        json=match_data
    )
    print("Match record created:", response.status_code, response.text)

app = Flask(__name__)
CORS(app)

load_dotenv()

with open("config.yaml", "r") as f:
    config = yaml.safe_load(f)

SUPABASE_URL = 'https://raxfqjcayzyiftzjhabr.supabase.co'
SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJheGZxamNheXp5aWZ0empoYWJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg5MTk0NjIsImV4cCI6MjA2NDQ5NTQ2Mn0.qmXfYOLwYNvlMhdCseqG5C46ki5CgasfkugQv7L0U2k'
HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}"
}

text_model = SentenceTransformer('paraphrase-MiniLM-L6-v2')

def image_similarity(path1, path2):
    try:
        image1 = preprocess(Image.open(path1)).unsqueeze(0).to(device)
        image2 = preprocess(Image.open(path2)).unsqueeze(0).to(device)

        with torch.no_grad():
            img_feat1 = clip_model.encode_image(image1)
            img_feat2 = clip_model.encode_image(image2)

        img_feat1 /= img_feat1.norm(dim=-1, keepdim=True)
        img_feat2 /= img_feat2.norm(dim=-1, keepdim=True)

        similarity = (img_feat1 @ img_feat2.T).item()
        return similarity
    except Exception as e:
        print("Image similarity error:", e)
        return 0.0

def text_similarity(desc1, desc2):
    vec1 = text_model.encode([desc1])[0]
    vec2 = text_model.encode([desc2])[0]
    return np.dot(vec1, vec2) / (np.linalg.norm(vec1) * np.linalg.norm(vec2))

def category_match(cat1, cat2):
    return 1.0 if cat1.lower() == cat2.lower() else 0.0

def location_similarity(lat1, lon1, lat2, lon2):
    try:
        R = 6371 
        lat1, lon1, lat2, lon2 = map(radians, [float(lat1), float(lon1), float(lat2), float(lon2)])
        dlat = lat2 - lat1
        dlon = lon2 - lon1

        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * atan2(sqrt(a), sqrt(1 - a))
        distance = R * c

        return max(0.0, 1.0 - distance / 10.0)
    except Exception as e:
        print("Location similarity error:", e)
        return 0.0

def is_potential_match(item1, item2):
    desc_score = text_similarity(item1["description"], item2["description"])
    img_score = image_similarity(item1["image_path"], item2["image_path"])
    loc_score = location_similarity(item1["latitude"], item1["longitude"], item2["latitude"], item2["longitude"])
    cat_score = category_match(item1["category"], item2["category"])

    final_score = (
        config["description_weight"] * desc_score +
        config["image_weight"] * img_score +
        config["location_weight"] * loc_score +
        config["category_weight"] * cat_score
    )
    print("description score: ", desc_score)
    print("image score: ", img_score)
    print("location score: ", loc_score)
    print("category score: ", cat_score)
    print("final score:",final_score)
    print("threshold:", config["threshold"])

    return {
    "match": bool(final_score >= config["threshold"]),
    "score": round(float(final_score), 3),
    "scores": {
        "desc": round(float(desc_score), 3),
        "image": round(float(img_score), 3),
        "location": round(float(loc_score), 3),
        "category": round(float(cat_score), 3)
    }
}

def download_image(image_url):
    response = requests.get(image_url)
    if response.status_code == 200:
        path = os.path.join("temp", os.path.basename(image_url))
        with open(path, "wb") as f:
            f.write(response.content)
        return path
    else:
        raise Exception(f"Failed to download image: {image_url}")

@app.route("/match_with_found_items", methods=["POST"])
def match_with_found_items():
    os.makedirs("temp", exist_ok=True)
    lost_img_file = request.files["lost_image"]
    lost_img_path = os.path.join("temp", "lost_query.png")
    lost_img_file.save(lost_img_path)
    lost_item_id = request.form["lost_item_id"]

    lost_item = {
        "description": request.form["lost_description"],
        "latitude": request.form["lost_latitude"],
        "longitude": request.form["lost_longitude"],
        "category": request.form["lost_category"],
        "image_path": lost_img_path
    }

    try:
        response = requests.get(f"{SUPABASE_URL}/rest/v1/found_items?select=*", headers=HEADERS)
        found_items = response.json()

        matches = []
        for item in found_items:
            try:
                found_img_path = download_image(item["image_URL"])
                found_item = {
                    "description": item["description"],
                    "latitude": item["latitude"],
                    "longitude": item["longitude"],
                    "category": item["category"],
                    "image_path": found_img_path
                }
                result = is_potential_match(found_item, lost_item)
                if result["match"]:
                    result["lost_item"] = item
                    create_match(lost_user_id=request.form["lost_user_id"], found_user_id=item["user_id"],lost_item_id = lost_item_id,found_item_id = item["item_id"])
                    matches.append(result)
                os.remove(found_img_path)
            except Exception as e:
                print("Error comparing:", e)
        print(matches)
        return jsonify({"potential_matches": matches})
    except Exception as e:
        return jsonify({"error": str(e)})
    finally:
        if os.path.exists(lost_img_path):
            os.remove(lost_img_path)

@app.route("/match_with_lost_items", methods=["POST"])
def match_with_lost_items():
    os.makedirs("temp", exist_ok=True)
    found_img_file = request.files["found_image"]
    found_img_path = os.path.join("temp", "found_query.png")
    found_img_file.save(found_img_path)
    found_item_id = request.form["found_item_id"]

    found_item = {
        "description": request.form["found_description"],
        "latitude": request.form["found_latitude"],
        "longitude": request.form["found_longitude"],
        "category": request.form["found_category"],
        "image_path": found_img_path
    }

    try:
        response = requests.get(f"{SUPABASE_URL}/rest/v1/lost_items?select=*", headers=HEADERS)
        lost_items = response.json()

        matches = []
        for item in lost_items:
            try:
                lost_img_path = download_image(item["image_URL"])
                lost_item = {
                    "description": item["description"],
                    "latitude": item["latitude"],
                    "longitude": item["longitude"],
                    "category": item["category"],
                    "image_path": lost_img_path
                }
                result = is_potential_match(found_item, lost_item)
                if result["match"]:
                    result["lost_item"] = item
                    create_match(lost_user_id=item["user_id"], found_user_id=request.form["found_user_id"],found_item_id=found_item_id,lost_item_id=item["item_id"])
                    matches.append(result)
                os.remove(lost_img_path)
            except Exception as e:
                print("Error comparing:", e)

        return jsonify({"potential_matches": matches})
    except Exception as e:
        return jsonify({"error": str(e)})
    finally:
        if os.path.exists(found_img_path):
            os.remove(found_img_path)

if __name__ == "__main__":
    app.run(debug=True)
