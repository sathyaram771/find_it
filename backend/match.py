from flask import Flask, request, jsonify
from sentence_transformers import SentenceTransformer
import numpy as np
from PIL import Image
import requests
import os
import sys
import math
import yaml
from io import BytesIO
from dotenv import load_dotenv
import torch
import clip
from math import radians, sin, cos, sqrt, atan2
from flask_cors import CORS
from uuid import uuid4
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import requests
import smtplib
from uuid import uuid4
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText


device = "cuda" if torch.cuda.is_available() else "cpu"
clip_model, preprocess = clip.load("ViT-B/32", device=device)

def resource_path(relative_path):
    """ Get absolute path to resource (works for dev and for PyInstaller) """
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")

    return os.path.join(base_path, relative_path)

build_path = resource_path("react_build")
app = Flask(
    __name__,
    static_folder=build_path,
    static_url_path="/"
)
CORS(app)

load_dotenv()

config_path = resource_path("backend/config.yaml")

with open(config_path, "r") as f:
    config = yaml.safe_load(f)

SUPABASE_URL = 'https://raxfqjcayzyiftzjhabr.supabase.co'
SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJheGZxamNheXp5aWZ0empoYWJyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg5MTk0NjIsImV4cCI6MjA2NDQ5NTQ2Mn0.qmXfYOLwYNvlMhdCseqG5C46ki5CgasfkugQv7L0U2k'
HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}"
}

text_model = SentenceTransformer('paraphrase-MiniLM-L6-v2')

def send_match_email_html_supabase_image(
    lost_email,
    lost_name,
    found_title,
    category,
    longitude,
    latitude,
    found_date,
    description,
    finder_name,
    finder_email,
    image_url
):
    print(image_url)
    sender_email = "sathyaalh3@gmail.com"
    sender_password = "jjai ufqf auvu vsck"

    subject = "Match Found for your Lost Item – Finder Details + Image"

    html_body = f"""
    <html>
    <body>
        <p>Hi <b>{lost_name}</b>,</p>

        <p>A possible match has been found for your lost item.</p>

        <h3>Found Item Details</h3>
        <ul>
            <li><b>Title:</b> {found_title}</li>
            <li><b>Category:</b> {category}</li>
            <li><b>Found Location longitude:</b> {longitude}</li>
            <li><b>Found Location latitude:</b> {latitude}</li>
            <li><b>Found Date:</b> {found_date}</li>
            <li><b>Description:</b> {description}</li>
        </ul>

        <h3>Finder Contact Details</h3>
        <ul>
            <li><b>Name:</b> {finder_name}</li>
            <li><b>Email:</b> {finder_email}</li>
        </ul>

        <h3>Found Item Image</h3>
        <p><a href="{image_url}" target="_blank">Click here to view the image</a></p>

        <p>Please contact the finder through email to confirm and retrieve the item.</p>
        <p>If this is the belonging of yours, make sure you to get the item_id from this person and enter the same in the dashbboard to close your case.</p>

        <p>Thanks,<br/>Lost &amp; Found System</p>
    </body>
    </html>
    """

    msg = MIMEMultipart("alternative")
    msg["From"] = sender_email
    msg["To"] = lost_email
    msg["Subject"] = subject
    msg.attach(MIMEText(html_body, "html"))

    with smtplib.SMTP("smtp.gmail.com", 587) as server:
        server.starttls()
        server.login(sender_email, sender_password)
        server.sendmail(sender_email, lost_email, msg.as_string())

    return "Email sent successfully"


def get_user_details(user_email):
    response = requests.get(
        f"{SUPABASE_URL}/rest/v1/users?email=eq.{user_email}&select=id,name,email",
        headers=HEADERS
    )
    if response.status_code != 200 or not response.json():
        return None
    return response.json()[0]


def get_item_details(table_name, item_id):
    response = requests.get(
        f"{SUPABASE_URL}/rest/v1/{table_name}?item_id=eq.{item_id}&select=*",
        headers=HEADERS
    )
    if response.status_code != 200 or not response.json():
        return None
    return response.json()[0]

def create_match(lost_user_id, found_user_id, lost_item_id,found_item_id,lost_user_email,found_user_email):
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
    
    lost_user = get_user_details(lost_user_email)
    found_user = get_user_details(found_user_email)
    found_item = get_item_details("found_items", found_item_id)

    print(lost_user)
    print(found_user)
    print(found_item)

    if not lost_user or not lost_user.get("email"):
        print("email not sent successfully 1")
        return {"success": False, "message": "Lost user email not found"}

    if not found_user or not found_user.get("email"):
        print("email not sent successfully 2")
        return {"success": False, "message": "Found user email not found"}

    if not found_item:
        print("email not sent successfully 3")
        return {"success": False, "message": "Found item details not found"}

    lost_email = lost_user.get("email")
    lost_name = lost_user.get("name", "User")

    finder_name = found_user.get("name", "Finder")
    finder_email = found_user.get("email", "Not Provided")

    found_title = found_item.get("title", "Item")
    category = found_item.get("category", "Not Provided")
    longitude = found_item.get("longitude", "Not Provided")
    latitude = found_item.get("latitude","Not Provided")
    found_date = found_item.get("date", "Not Provided")
    description = found_item.get("description", "Not Provided")
    image_url = found_item.get("image_URL", "")

    send_match_email_html_supabase_image(
        lost_email=lost_email,
        lost_name=lost_name,
        found_title=found_title,
        category=category,
        latitude = latitude,
        longitude=longitude,
        found_date=found_date,
        description=description,
        finder_name=finder_name,
        finder_email=finder_email,
        image_url=image_url
    )

    print("email sent successfully")

    return {"success": True, "message": "Match created and email sent", "chat_room_id": chat_room_id}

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
    
from flask import send_from_directory

@app.route("/")
def serve():
    return send_from_directory(app.static_folder, "index.html")

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(app.static_folder, path)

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
                    "image_path": found_img_path,
                    "case_closed": item["case_closed"]
                }
                result = is_potential_match(found_item, lost_item)
                if result["match"] and found_item["case_closed"] == False:
                    result["lost_item"] = item
                    create_match(lost_user_id=request.form["lost_user_id"], found_user_id=item["user_id"],lost_item_id = lost_item_id,found_item_id = item["item_id"],lost_user_email=request.form["lost_user_email"],found_user_email=item["user_email"])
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
                    "image_path": lost_img_path,
                    "case_closed": item["case_closed"]
                }
                result = is_potential_match(found_item, lost_item)
                if result["match"] and lost_item["case_closed"] == False:
                    result["lost_item"] = item
                    create_match(lost_user_id=item["user_id"], found_user_id=request.form["found_user_id"],found_item_id=found_item_id,lost_item_id=item["item_id"],lost_user_email=item["user_email"],found_user_email=request.form["found_user_email"])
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

@app.route("/close_case", methods=["POST"])
def close_case():
    data = request.json
    lost_item_id = data["lost_item_id"]
    found_item_id = data["found_item_id"]
    found_user_email = data["found_user_email"]

    found_check = requests.get(
        f"{SUPABASE_URL}/rest/v1/found_items?item_id=eq.{found_item_id}&user_email=eq.{found_user_email}&select=item_id",
        headers=HEADERS
    )

    if found_check.status_code != 200 or not found_check.json():
        return jsonify({
            "success": False,
            "message": "Invalid Found Item ID or email mismatch"
        })

    lost_update = requests.patch(
        f"{SUPABASE_URL}/rest/v1/lost_items?item_id=eq.{lost_item_id}",
        headers={**HEADERS, "Content-Type": "application/json"},
        json={"case_closed": True}
    )

    found_update = requests.patch(
        f"{SUPABASE_URL}/rest/v1/found_items?item_id=eq.{found_item_id}",
        headers={**HEADERS, "Content-Type": "application/json"},
        json={"case_closed": True}
    )

    if lost_update.status_code not in [200, 204] or found_update.status_code not in [200, 204]:
        return jsonify({
            "success": False,
            "message": "Failed to update case status"
        })

    return jsonify({
        "success": True,
        "message": "Case closed successfully"
    })


if __name__ == "__main__":
    app.run(debug=True)
