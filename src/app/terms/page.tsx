import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | ROTA",
  description: "Terms of Service for ROTA",
};

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
      <div className="prose prose-neutral max-w-none">
        <p className="text-neutral-600 mb-4">
          <strong>Last updated:</strong> January 2024
        </p>
        <h2>Agreement to Terms</h2>
        <p>
          By accessing or using our website, you agree to be bound by these
          Terms of Service and all applicable laws and regulations. If you do
          not agree with any of these terms, you are prohibited from using or
          accessing this site.
        </p>

        <h2>Use License</h2>
        <p>
          Permission is granted to temporarily download one copy of the
          materials on ROTA&apos;s website for personal, non-commercial
          transitory viewing only. This is the grant of a license, not a
          transfer of title.
        </p>

        <h2>Disclaimer</h2>
        <p>
          The materials on ROTA&apos;s website are provided on an &apos;as
          is&apos; basis. ROTA makes no warranties, expressed or implied, and
          hereby disclaims and negates all other warranties including, without
          limitation, implied warranties or conditions of merchantability,
          fitness for a particular purpose, or non-infringement of intellectual
          property or other violation of rights.
        </p>

        <h2>Limitations</h2>
        <p>
          In no event shall ROTA or its suppliers be liable for any damages
          (including, without limitation, damages for loss of data or profit, or
          due to business interruption) arising out of the use or inability to
          use the materials on ROTA&apos;s website, even if ROTA or a ROTA
          authorized representative has been notified orally or in writing of
          the possibility of such damage.
        </p>

        <h2>Contact Us</h2>
        <p>
          If you have questions about these Terms of Service, please contact us
          at:{" "}
          <a href="mailto:hello@use-rota.com" className="text-rota-blue">
            hello@use-rota.com
          </a>
        </p>
      </div>
    </div>
  );
}
