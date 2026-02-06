import Component1 from "./components/component1";
import './styles/foundpage.css';
import { useState } from "react";
import { supabase } from './authentication/supabase';

function Foundpage(){
      const [description, setDescription] = useState('');
      const [date, setDate] = useState('');
      const [locationMode, setLocationMode] = useState('manual');
      const [latitude, setLatitude] = useState('');
      const [longitude, setLongitude] = useState('');
      const [category, setCategory] = useState('');
      const [image, setImage] = useState(null);
    
      const getCurrentLocation = () => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            position => {
              setLatitude(position.coords.latitude);
              setLongitude(position.coords.longitude);
            },
            error => {
              alert("Unable to retrieve your location");
            }
          );
        } else {
          alert("Geolocation is not supported by this browser.");
        }
      };
    
      const handleSubmit = async (e) => {
e.preventDefault();

  if (!image) {
    alert("Please select an image");
    return;
  }

  const user = await supabase.auth.getUser();
  const user_id = localStorage.getItem('user_id');

  if (!user_id) {
    alert("User not logged in");
    return;
  }

  const fileExt = image.name.split('.').pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `found_items/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('found-images')
    .upload(filePath, image);

  if (uploadError) {
    console.error("Upload Error:", uploadError.message, uploadError);
    alert("Image upload failed: " + uploadError.message);
    return;
  }

  const { data: publicUrlData } = supabase.storage
    .from('found-images')
    .getPublicUrl(filePath);

  const imageUrl = publicUrlData.publicUrl;
  const user_email = localStorage.getItem('user_email');

  const { data, error } = await supabase.from('found_items').insert([
    {
      user_id,
      description,
      date,
      latitude,
      longitude,
      category,
      image_URL: imageUrl,
      case_closed: false,
      user_email,
    }
  ])
  .select();

  const item_id = data[0].item_id;
  alert(item_id,toString());


  if (error) {
  console.error("Insert error:", error.message, error.details, error);
  alert("Submission failed: " + error.message);
} else {
    alert("Item reported successfully!");
    const formData = new FormData();
    formData.append("found_description", description);
    formData.append("found_latitude", latitude);
    formData.append("found_longitude", longitude);
    formData.append("found_category", category);
    formData.append("found_image", image);
    const user_id = localStorage.getItem('user_id');
    const user_email = localStorage.getItem('user_email');
    formData.append("found_user_email",user_email);
    formData.append("found_user_id", user_id);
    formData.append("found_item_id",item_id);
    alert("The user value in foundpage"+user_email);
    try {
      const response = await fetch("http://127.0.0.1:5000/match_with_lost_items", {
        method: "POST",
        body: formData
      });

      const result = await response.json();
      console.log("Matching Results:", result);
    } catch (err) {
      console.error("Error during matching:", err);
    }
  }
      };
    return(
        <div>
             <div>
            <Component1 title=" FOUND ITEMS" />
            <form onSubmit={handleSubmit} style={{ maxWidth: '500px', margin: 'auto' }}>
      <h2>Report Found Item</h2>

      <label>Description:</label><br />
      <textarea
        rows="4"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
        style={{ width: '100%' }}
      /><br /><br />

      <label>Date:</label><br />
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      /><br /><br />

      <label>Location:</label><br />
      <select
        value={locationMode}
        onChange={(e) => setLocationMode(e.target.value)}
      >
        <option value="manual">Enter manually</option>
        <option value="current">Use current location</option>
      </select><br /><br />

      {locationMode === "manual" ? (
        <>
          <input
            type="text"
            placeholder="Latitude"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Longitude"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            required
          /><br /><br />
        </>
      ) : (
        <button type="button" onClick={getCurrentLocation}>
          Get Current Location
        </button>
      )}

      <label>Category:</label><br />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
      >
        <option value="">--Select Category--</option>
        <option value="electronics">Electronics</option>
        <option value="personal">Personal Belongings</option>
        <option value="ornaments">Ornaments</option>
      </select><br /><br />
      <label>Upload Image of Lost Item:</label><br />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          required
        />

      <button type="submit">Submit</button>
    </form>
            
        </div>
            
        </div>
    );
}

export default Foundpage;