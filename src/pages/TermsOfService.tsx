import Header from "@/components/Header";
import Footer from "@/components/Footer";

const TermsOfService = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <main className="container mx-auto px-4 pt-28 pb-16 max-w-4xl prose prose-slate dark:prose-invert">
      <h1>Terms of Service</h1>
      <p className="text-muted-foreground">Last updated: April 2, 2026</p>

      <h2>1. Acceptance of Terms</h2>
      <p>By accessing or using the IZYCOM Learn Hub platform operated by IZYCOM Consults Ltd, you agree to be bound by these Terms of Service. If you do not agree, do not use our services.</p>

      <h2>2. Description of Services</h2>
      <p>IZYCOM Learn Hub provides:</p>
      <ul>
        <li>Online learning courses in GRC, cybersecurity, and professional development.</li>
        <li>AI-powered GRC compliance advisory and VAPT simulation tools.</li>
        <li>Compliance calendar with multi-country regulatory tracking.</li>
        <li>Certificate generation and verification.</li>
        <li>Discussion forums and collaborative learning features.</li>
      </ul>

      <h2>3. User Accounts</h2>
      <ul>
        <li>You must provide accurate and complete registration information.</li>
        <li>You are responsible for maintaining the confidentiality of your credentials.</li>
        <li>You must be at least 18 years old to create an account.</li>
        <li>One account per person; sharing accounts is prohibited.</li>
      </ul>

      <h2>4. Acceptable Use</h2>
      <p>You agree NOT to:</p>
      <ul>
        <li>Use the platform for illegal activities or in violation of any applicable law.</li>
        <li>Attempt to exploit, hack, or test the security of the platform without authorization.</li>
        <li>Share course materials, quiz answers, or certificates with unauthorized parties.</li>
        <li>Use AI tools (GRC/VAPT) for actual malicious attacks against real systems.</li>
        <li>Upload malicious content, spam, or engage in harassment.</li>
        <li>Circumvent access controls, DRM, or payment mechanisms.</li>
      </ul>

      <h2>5. AI Tools Disclaimer</h2>
      <p>The GRC AI and VAPT Expert tools provide simulated, educational outputs only. They do NOT constitute professional security audits, legal advice, or compliance certifications. Real-world penetration testing requires explicit written authorization from system owners. IZYCOM is not liable for any misuse of AI-generated guidance.</p>

      <h2>6. Intellectual Property</h2>
      <ul>
        <li>All course content, platform code, and branding are owned by IZYCOM Consults Ltd.</li>
        <li>Certificates are issued under IZYCOM's authority and may be revoked for cause.</li>
        <li>User-generated content (forum posts, reviews) remains yours, but you grant us a license to display it on the platform.</li>
      </ul>

      <h2>7. Payments & Refunds</h2>
      <ul>
        <li>Course prices are displayed in the applicable currency at time of purchase.</li>
        <li>Payments are processed securely through our payment partners.</li>
        <li>Refund requests must be submitted within 7 days of purchase if less than 20% of course content has been accessed.</li>
        <li>Free courses and promotional offers are not eligible for refunds.</li>
      </ul>

      <h2>8. Limitation of Liability</h2>
      <p>To the maximum extent permitted by law, IZYCOM Consults Ltd shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform.</p>

      <h2>9. Termination</h2>
      <p>We reserve the right to suspend or terminate accounts that violate these terms. You may delete your account at any time by contacting support.</p>

      <h2>10. Governing Law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria. Disputes shall be resolved through arbitration in Abuja, Nigeria, unless otherwise required by applicable consumer protection laws in your jurisdiction.</p>

      <h2>11. Contact</h2>
      <ul>
        <li><strong>Email:</strong> legal@izycomconsults.com</li>
        <li><strong>Address:</strong> CBD, Abuja, Nigeria</li>
        <li><strong>Phone:</strong> +234 706 458 2355</li>
      </ul>
    </main>
    <Footer />
  </div>
);

export default TermsOfService;
