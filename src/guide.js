import Component1 from "./components/header";
import "./styles/guide.css";

function Guide() {
  return (
    <div className="guide-container">
      <Component1 title="USER GUIDE" />

      <div className="guide-content">
        <section className="guide-section">
          <h2>Welcome to FIND IT</h2>
          <p>
            FIND IT is a smart lost-and-found platform designed to help users
            report lost items, register found items, and securely close cases
            once an item is recovered.
          </p>
        </section>

        <section className="guide-section">
          <h3>Step 1: Login / Signup</h3>
          <p>
            Create an account using your email address or login with your
            existing credentials. Only authenticated users can access the
            platform features.
          </p>
        </section>

        <section className="guide-section">
          <h3>Step 2: Reporting a Lost Item</h3>
          <ul>
            <li>Navigate to <b>Report Item Lost</b></li>
            <li>Enter item description, category, date, and location</li>
            <li>Upload a clear image of the lost item</li>
            <li>Submit the form to register the lost item</li>
          </ul>
        </section>

        <section className="guide-section">
          <h3>Step 3: Reporting a Found Item</h3>
          <ul>
            <li>Go to <b>Report Item Found</b></li>
            <li>Provide details of the found item</li>
            <li>Upload an image and submit the form</li>
          </ul>
        </section>

        <section className="guide-section">
          <h3>Step 4: Dashboard & Case Closure</h3>
          <p>
            In the dashboard, users can view their reported lost and found items.
            When a match is identified, the case can be closed by providing the
            Found Item ID and the Found User’s email.
          </p>
        </section>

        <section className="guide-section highlight">
          <h3>Security & Privacy</h3>
          <p>
            All actions are protected through authentication. Unauthorized users
            cannot access application pages without logging in.
          </p>
        </section>

        <section className="guide-section">
          <h3>Logout</h3>
          <p>
            Always logout using the sidebar option to securely end your session.
          </p>
        </section>
      </div>
    </div>
  );
}

export default Guide;
