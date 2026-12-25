"use client";

export default function Home() {
  return (
    <main>
      <header>
        <nav>
          <h1>HealthCore</h1>
          <ul>
            <li><a href="#services">Services</a></li>
            <li><a href="#clinics">Clinics</a></li>
            <li><a href="#about">About</a></li>
          </ul>
        </nav>
      </header>

      <section className="hero">
        <h1>Healthcare that fits your life</h1>
        <p>Same-day appointments, extended hours, bilingual care</p>
        <a href="#contact" className="btn btn-primary">Book an Appointment</a>
      </section>

      <section id="services" className="services">
        <h2>Our Services</h2>
        <div className="service-grid">
          <article className="service-card">
            <h3>Primary Care</h3>
            <p>Comprehensive healthcare for you and your family</p>
          </article>
          <article className="service-card">
            <h3>Specialist Consultations</h3>
            <p>Expert specialists for specialized health needs</p>
          </article>
          <article className="service-card">
            <h3>Chronic Disease Management</h3>
            <p>Ongoing support for managing chronic conditions</p>
          </article>
          <article className="service-card">
            <h3>Preventive Health</h3>
            <p>Wellness programs and preventive care services</p>
          </article>
        </div>
      </section>

      <section id="clinics" className="clinics">
        <h2>Find a Clinic Near You</h2>
        <div className="clinic-grid">
          <article className="clinic-card">
            <h3>Austin Central</h3>
            <p>Austin, Texas</p>
            <p>+1-512-340-8800</p>
            <p>Mo-Fr 7:00-20:00, Sa 9:00-15:00</p>
            <a href="#contact">Book Now</a>
          </article>
          <article className="clinic-card">
            <h3>Austin North</h3>
            <p>Austin, Texas</p>
            <p>+1-512-340-8810</p>
            <p>Mo-Fr 8:00-19:00</p>
            <a href="#contact">Book Now</a>
          </article>
          <article className="clinic-card">
            <h3>San Antonio</h3>
            <p>San Antonio, Texas</p>
            <p>+1-210-720-4400</p>
            <p>Mo-Fr 8:00-19:00</p>
            <a href="#contact">Book Now</a>
          </article>
        </div>
      </section>

      <section id="about" className="about">
        <h2>About HealthCore</h2>
        <p>
          Since 2011, HealthCore has been providing accessible, high-quality healthcare
          across multiple locations. We&apos;re committed to making healthcare convenient and
          caring, with same-day bookings and bilingual support.
        </p>
      </section>

      <section id="contact" className="contact">
        <h2>Get in Touch</h2>
        <p>Ready to schedule an appointment? Contact us today.</p>
        <a href="mailto:info@healthcore.com" className="btn btn-primary">Email our front desk</a>
        <a href="tel:+15123408800" className="btn">Call (512) 340-8800</a>
      </section>

      <footer>
        <p>&copy; 2024 HealthCore. All rights reserved.</p>
        <p>HIPAA compliant | GDPR compliant</p>
      </footer>

      {/* Styles moved to globals.css for PW-2 fix — no more styled-jsx runtime overhead */}
    </main>
  );
}
