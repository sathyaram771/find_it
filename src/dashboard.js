import { useEffect, useState } from "react";
import { supabase } from "./authentication/supabase";
import "./styles/dashboard.css";
import Component1 from "./components/header";

function Dashboard() {
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [inputs, setInputs] = useState({});
  const user_id = localStorage.getItem("user_id");

  useEffect(() => {
    loadDashboard();

    const lostSub = supabase
      .channel("lost-items-realtime")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "lost_items" },
        payload => {
          setLostItems(prev =>
            prev.map(item =>
              item.item_id === payload.new.item_id
                ? payload.new
                : item
            )
          );
        }
      )
      .subscribe();

    const foundSub = supabase
      .channel("found-items-realtime")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "found_items" },
        payload => {
          setFoundItems(prev =>
            prev.map(item =>
              item.item_id === payload.new.item_id
                ? payload.new
                : item
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(lostSub);
      supabase.removeChannel(foundSub);
    };
  }, []);

  const loadDashboard = async () => {
    const { data: lost } = await supabase
      .from("lost_items")
      .select("*")
      .eq("user_id", user_id);

    const { data: found } = await supabase
      .from("found_items")
      .select("*")
      .eq("user_id", user_id);

    setLostItems(lost || []);
    setFoundItems(found || []);
  };

  const handleInputChange = (itemId, field, value) => {
    setInputs({
      ...inputs,
      [itemId]: {
        ...inputs[itemId],
        [field]: value
      }
    });
  };

  const closeCase = async (lost_item_id) => {
    const entry = inputs[lost_item_id];

    if (!entry?.found_item_id || !entry?.found_user_email) {
      alert("Please enter Found Item ID and Found User Email");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/close_case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lost_item_id,
          found_item_id: entry.found_item_id,
          found_user_email: entry.found_user_email
        })
      });

      const result = await response.json();

      if (!result.success) {
        alert(result.message);
        return;
      }

      alert("Case closed successfully");

      setLostItems(prev =>
        prev.map(item =>
          item.item_id === lost_item_id
            ? { ...item, case_closed: true }
            : item
        )
      );

    } catch {
      alert("Error closing case");
    }
  };

  return (
    <div>
      <Component1 title="DASHBOARD" />

      <div className="dashboard-container">
        <h2 className="dashboard-title">My Lost Items</h2>

        {lostItems.map(item => (
          <div key={item.item_id} className="item-card">
            <div className="item-details">
              <p><b>Item ID:</b> {item.item_id}</p>
              <p><b>Description:</b> {item.description}</p>
              <p><b>Category:</b> {item.category}</p>
              <p><b>Date:</b> {item.date}</p>
              <p><b>Location:</b> {item.latitude}, {item.longitude}</p>
              <p className={`status ${item.case_closed ? "closed" : "open"}`}>
                {item.case_closed ? "Closed" : "Open"}
              </p>
              <img src={item.image_URL} />
            </div>

            {!item.case_closed ? (
              <div className="close-section">
                <input
                  type="text"
                  placeholder="Found Item ID"
                  onChange={e =>
                    handleInputChange(item.item_id, "found_item_id", e.target.value)
                  }
                />
                <input
                  type="email"
                  placeholder="Found User Email"
                  onChange={e =>
                    handleInputChange(item.item_id, "found_user_email", e.target.value)
                  }
                />
                <button
                  className="close-btn open"
                  onClick={() => closeCase(item.item_id)}
                >
                  Close Case
                </button>
              </div>
            ) : (
              <button className="close-btn closed">Case Closed</button>
            )}
          </div>
        ))}

        <h2 className="dashboard-title">My Found Items</h2>

        {foundItems.map(item => (
          <div key={item.item_id} className="item-card">
            <div className="item-details">
              <p><b>Item ID:</b> {item.item_id}</p>
              <p><b>Description:</b> {item.description}</p>
              <p><b>Category:</b> {item.category}</p>
              <p><b>Date:</b> {item.date}</p>
              <p><b>Location:</b> {item.latitude}, {item.longitude}</p>
              <p className={`status ${item.case_closed ? "closed" : "open"}`}>
                {item.case_closed ? "Closed" : "Open"}
              </p>
              <img src={item.image_URL} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
