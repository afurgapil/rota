import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | ROTA",
  description: "Privacy Policy for ROTA",
};

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
      <div className="prose prose-neutral max-w-none">
        <p className="text-neutral-600 mb-4">
          <strong>Last updated:</strong> January 2024
        </p>
        <h2>Introduction</h2>
        <p>
          ROTA (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is committed
          to protecting your privacy. This Privacy Policy explains how we
          collect, use, disclose, and safeguard your information when you visit
          our website or use our services.
        </p>

        <h2>Information We Collect</h2>
        <p>
          We may collect information about you in a variety of ways. The
          information we may collect on our website includes:
        </p>
        <ul>
          <li>Personal data, such as name, email address, company, and role</li>
          <li>Usage data, including how you interact with our website</li>
          <li>
            Technical data, such as IP address, browser type, and device
            information
          </li>
        </ul>

        <h2>How We Use Your Information</h2>
        <p>We use the information collected for various purposes:</p>
        <ul>
          <li>To provide, operate, and maintain our website</li>
          <li>To improve, personalize, and expand our website</li>
          <li>To understand and analyze how you use our website</li>
          <li>To communicate with you, including for customer service</li>
          <li>
            To send you updates, promotional materials, and other information
          </li>
        </ul>

        <h2>Contact Us</h2>
        <p>
          If you have questions about this Privacy Policy, please contact us at:{" "}
          <a href="mailto:hello@use-rota.com" className="text-rota-blue">
            hello@use-rota.com
          </a>
        </p>
      </div>
    </div>
  );
}
