/**
 * @file page.tsx
 * @description Terms of Service page for Nexus.
 * @architecture Static public route using the shared light archival NexusLegalLayout.
 */
import {
  NexusLegalLayout,
  NexusLegalSection,
} from "@/components/landing/nexus-landing";

export const metadata = {
  title: "Terms of Service | Nexus",
  description: "Terms of Service for Nexus Workspace",
};

const TERMS_SECTIONS = [
  {
    number: "01",
    title: "Acceptance of Terms",
    body: 'By accessing and using Nexus ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.',
  },
  {
    number: "02",
    title: "Description of Service",
    body: "Nexus is a personal knowledge workspace designed to help users organize research, tasks, and learning materials. We reserve the right to modify, suspend, or discontinue the Service at any time, with or without notice.",
  },
  {
    number: "03",
    title: "User Accounts",
    body: "You are responsible for maintaining the security of your account and password. Nexus cannot and will not be liable for any loss or damage from your failure to comply with this security obligation. You must provide accurate and complete information when creating an account.",
  },
  {
    number: "04",
    title: "User Content",
    body: "You retain all rights to the content you post in Nexus. By posting content, you grant us a license to host, store, and display that content solely for the purpose of providing the Service to you. We do not claim ownership of your data.",
  },
  {
    number: "05",
    title: "Acceptable Use",
    body: "You agree not to use the Service for any unlawful purpose or in any way that interrupts, damages, or impairs the Service. This includes, but is not limited to, distributing malware, attempting to breach security, or scraping data.",
  },
  {
    number: "06",
    title: "Limitation of Liability",
    body: 'Nexus is provided "as is" without any warranties. In no event shall Nexus be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the Service or any loss of data.',
  },
  {
    number: "07",
    title: "Changes to Terms",
    body: "We may update these terms from time to time. We will notify users of any material changes by posting the new Terms of Service on this page. Your continued use of the Service after changes constitutes acceptance of the new terms.",
  },
] as const;

/**
 * @desc Renders the Terms of Service content in the light editorial layout.
 */
export default function TermsPage() {
  const lastUpdated = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <NexusLegalLayout
      title="Terms of Service"
      summary="Plain, straightforward rules for using Nexus—your content stays yours, and we ask that you use the workspace responsibly."
      activePage="terms"
      lastUpdated={lastUpdated}
    >
      {TERMS_SECTIONS.map((section, index) => (
        <NexusLegalSection
          key={section.number}
          number={section.number}
          title={section.title}
          first={index === 0}
        >
          <p>{section.body}</p>
        </NexusLegalSection>
      ))}
    </NexusLegalLayout>
  );
}
