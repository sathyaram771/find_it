import requests

BASE_URL = "http://127.0.0.1:5000"

LOST_DATA = {
    "lost_description": "blue color iphone 13",
    "lost_latitude": "13.145",
    "lost_longitude": "80.205",
    "lost_category": "electronics"
}
FOUND_DATA = {
    "found_description": "new iphone 13 phone in blue color",
    "found_latitude": "12.9721",
    "found_longitude": "77.5950",
    "found_category": "electronics"
}

LOST_IMAGE_PATH = "lostimage.jpg"
FOUND_IMAGE_PATH = "foundimage.jpg"

def test_match_with_found_items():
    files = {'lost_image': open(LOST_IMAGE_PATH, 'rb')}
    response = requests.post(f"{BASE_URL}/match_with_found_items", data=LOST_DATA, files=files)
    print("=== /match_with_found_items Response ===")
    print(response.status_code)
    print(response.json())

def test_match_with_lost_items():
    files = {'found_image': open(FOUND_IMAGE_PATH, 'rb')}
    response = requests.post(f"{BASE_URL}/match_with_lost_items", data=FOUND_DATA, files=files)
    print("=== /match_with_lost_items Response ===")
    print(response.status_code)
    print(response.json())

if __name__ == "__main__":
    test_match_with_lost_items()
