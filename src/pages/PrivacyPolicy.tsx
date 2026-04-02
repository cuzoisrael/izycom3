import Header from "@/components/Header";
import Footer from "@/components/Footer";

const PrivacyPolicy = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <main className="container mx-auto px-4 pt-28 pb-16 max-w-4xl prose prose-slate dark:prose-invert">
      <h1>Privacy Policy</h1>
      <p className="text-muted-foreground">Last updated: April 2, 2026</p>

      <h2>1. Introduction</h2>
      <p>IZYCOM Consults Ltd ("we", "us", "our") operates the IZYCOM Learn Hub platform. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.</p>

      <h2>2. Information We Collect</h2>
      <h3>Personal Data</h3>
      <ul>
        <li><strong>Account Information:</strong> Name, email address, phone number, country, and timezone when you register.</li>
        <li><strong>Profile Data:</strong> Avatar, professional details, and preferences you provide.</li>
        <li><strong>Learning Data:</strong> Course enrollments, quiz scores, certificates, and progress.</li>
        <li><strong>Compliance Data:</strong> GRC task completions, audit logs, and framework preferences.</li>
      </ul>
      <h3>Automatically Collected Data</h3>
      <ul>
        <li>Device information, browser type, and IP address.</li>
        <li>Usage analytics (pages visited, features used, session duration).</li>
      </ul>

      <h2>3. How We Use Your Information</h2>
      <ul>
        <li>Provide and improve our learning and GRC services.</li>
        <li>Personalize compliance calendars and deadlines based on your country.</li>
        <li>Send transactional emails (enrollment confirmations, certificate issuance, password resets).</li>
        <li>Generate certificates and maintain audit trails.</li>
        <li>Comply with legal obligations (NDPR, GDPR, CCPA, POPIA, PDPA).</li>
      </ul>

      <h2>4. Data Protection & Security</h2>
      <p>We implement industry-standard security measures including:</p>
      <ul>
        <li>Row-Level Security (RLS) ensuring users can only access their own data.</li>
        <li>Encrypted data transmission (TLS/SSL).</li>
        <li>Role-Based Access Control (RBAC) for administrative functions.</li>
        <li>Regular security audits and vulnerability assessments.</li>
        <li>Password strength enforcement and leaked password protection.</li>
      </ul>

      <h2>5. International Data Transfers</h2>
      <p>Your data may be processed in jurisdictions outside your country of residence. We ensure appropriate safeguards are in place in accordance with GDPR, NDPR, and other applicable frameworks.</p>

      <h2>6. Your Rights</h2>
      <p>Depending on your jurisdiction, you have the right to:</p>
      <ul>
        <li><strong>Access</strong> your personal data.</li>
        <li><strong>Rectify</strong> inaccurate or incomplete data.</li>
        <li><strong>Delete</strong> your account and associated data.</li>
        <li><strong>Export</strong> your data in a portable format.</li>
        <li><strong>Withdraw consent</strong> for optional data processing.</li>
        <li><strong>Lodge a complaint</strong> with your local data protection authority (e.g., NITDA for Nigeria, ICO for UK).</li>
      </ul>

      <h2>7. Data Retention</h2>
      <p>We retain your data for as long as your account is active. Certificates and audit logs are retained for compliance purposes (minimum 7 years). You may request deletion at any time by contacting us.</p>

      <h2>8. Third-Party Services</h2>
      <p>We use select third-party services for authentication (Google OAuth), AI-powered analysis (GRC/VAPT modules), and analytics. These services have their own privacy policies and are bound by data processing agreements.</p>

      <h2>9. Cookies</h2>
      <p>We use essential cookies for authentication and session management. No third-party tracking cookies are used without your consent.</p>

      <h2>10. Contact Us</h2>
      <p>For privacy inquiries or data requests:</p>
      <ul>
        <li><strong>Email:</strong> privacy@izycomconsults.com</li>
        <li><strong>Address:</strong> CBD, Abuja, Nigeria</li>
        <li><strong>Phone:</strong> +234 706 458 2355</li>
      </ul>

      <h2>11. Changes to This Policy</h2>
      <p>We may update this policy periodically. Material changes will be communicated via email or in-app notification.</p>
    </main>
    <Footer />
  </div>
);

export default PrivacyPolicy;
