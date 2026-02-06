import Component1 from "./components/header";
import "./styles/about.css";

function About() {
  return (
    <div className="about-container">
      <Component1 title="ABOUT FIND IT" />

      <div className="about-content">
        <section className="about-section intro">
          <h2>What is FIND IT?</h2>
          <p>
            FIND IT is a centralized lost-and-found web application designed to
            help individuals recover lost belongings efficiently by connecting
            people who have lost items with those who have found them.
          </p>
        </section>

        <section className="about-section">
          <h3>Core Objective</h3>
          <p>
            The primary objective of FIND IT is to simplify the process of
            reporting, tracking, and recovering lost items by providing a secure
            and user-friendly digital platform.
          </p>
        </section>

        <section className="about-section">
          <h3>Mission</h3>
          <p>
            Our mission is to reduce the stress and uncertainty associated with
            lost belongings by enabling quick reporting, transparent tracking,
            and reliable communication between users.
          </p>
        </section>

        <section className="about-section highlight">
          <h3>Vision</h3>
          <p>
            To become a trusted and widely adopted lost-and-found solution that
            promotes honesty, responsibility, and community cooperation.
          </p>
        </section>

        <section className="about-section">
          <h3>Core Values</h3>
          <ul>
            <li><b>Trust:</b> Secure access and authenticated usage</li>
            <li><b>Transparency:</b> Clear tracking of lost and found items</li>
            <li><b>Accessibility:</b> Simple and intuitive user experience</li>
            <li><b>Integrity:</b> Encouraging ethical handling of found items</li>
          </ul>
        </section>

        <section className="about-section">
          <h3>Why FIND IT?</h3>
          <p>
            Traditional lost-and-found systems are fragmented and inefficient.
            FIND IT provides a unified platform that ensures accountability,
            faster recovery, and better user experience.
          </p>
        </section>
      </div>
    </div>
  );
}

export default About;
