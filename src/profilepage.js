import React, { useEffect, useState } from "react";
import { supabase } from "./authentication/supabase";
import "./styles/profile.css";
import Component1 from "./components/component1";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);

      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

      if (authError) {
        console.error("Auth error:", authError.message);
        setLoading(false);
        return;
      }

      if (!authUser) {
        console.error("No user logged in");
        setLoading(false);
        return;
      }

      // Fetch user details from your "users" table using uuid
      alert(authUser.id.toString());
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", authUser.id) // assuming "id" column matches Supabase UUID
        .single();

      if (error) {
        console.error("Error fetching user:", error.message);
      } else {
        setUser(data);
      }

      setLoading(false);
    };

    fetchUser();
  }, []);

  if (loading) return <p>Loading profile...</p>;
  if (!user) return <p>No profile found.</p>;

  return (
    <div className="profile-container">
      <Component1 />
      <h2>{user.name}'s Profile</h2>
      <p><strong>Email:</strong> {user.email}</p>
      <p><strong>Joined:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
    </div>
  );
}

export default Profile;
