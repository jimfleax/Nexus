/**
 * @file page.tsx
 * @description Privacy Policy page for Nexus.
 * @architecture Static public route using the shared light archival NexusLegalLayout.
 */
import {
  NexusLegalLayout,
  NexusLegalSection,
} from "@/components/landing/nexus-landing";

export const metadata = {
  title: "Privacy Policy | Nexus",
  description: "Privacy Policy for Nexus Workspace",
};

const PRIVACY_TEXT_SECTIONS = [
  {
    number: "02",
    title: "How We Use Your Data",
    body: "Your data is strictly used to provide, maintain, and improve the Nexus service. We do not sell your personal data or content to third parties. Your knowledge workspace is private to you.",
  },
  {
    number: "03",
    title: "Data Storage and Security",
    body: "We use industry-standard encryption to protect your data both in transit and at rest. While no service is completely secure, we take significant measures to safeguard your information against unauthorized access, alteration, or destruction.",
  },
  {
    number: "04",
    title: "Third-Party Services",
    body: "We use trusted third-party sub-processors for infrastructure hosting (e.g., Vercel, MongoDB) and authentication. These providers are bound by strict confidentiality and data protection agreements.",
  },
  {
    number: "05",
    title: "Your Rights",
    body: "You have full control over your data. You can access, export, modify, or permanently delete your account and all associated content at any time through your account settings.",
  },
  {
    number: "06",
    title: "Cookies",
    body: "We use essential cookies strictly to keep you logged in and secure your session. We do not use intrusive tracking cookies or cross-site advertising scripts.",
  },
] as const;

/**
 * @desc Renders the Privacy Policy content in the light editorial layout.
 */
export default function PrivacyPolicyPage() {
  const lastUpdated = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <NexusLegalLayout
      title="Privacy Policy"
      summary="Your workspace is private to you. Here is what we collect to run Nexus, how we keep it safe, and how you stay in control."
      activePage="policy"
      lastUpdated={lastUpdated}
    >
      <NexusLegalSection number="01" title="Information We Collect" first>
        <p>
          When you use Nexus, we collect the following types of information:
        </p>
        <ul className="space-y-2.5 rounded-2xl border border-[#2D1B4E]/10 bg-[#F8F4FB]/70 p-5 text-[15px]">
          <li>
            <strong className="font-semibold text-[#2D1B4E]">
              Account Information:
            </strong>{" "}
            Your email address and basic profile details required for
            authentication.
          </li>
          <li>
            <strong className="font-semibold text-[#2D1B4E]">
              Content Data:
            </strong>{" "}
            The projects, lists, and resources you create and store within the
            platform.
          </li>
          <li>
            <strong className="font-semibold text-[#2D1B4E]">
              Usage Data:
            </strong>{" "}
            Anonymous analytics on how you interact with the interface to help
            us improve the experience.
          </li>
        </ul>
      </NexusLegalSection>

      {PRIVACY_TEXT_SECTIONS.map((section) => (
        <NexusLegalSection
          key={section.number}
          number={section.number}
          title={section.title}
        >
          <p>{section.body}</p>
        </NexusLegalSection>
      ))}

      <NexusLegalSection number="07" title="Contact Us">
        <p>
          If you have any questions about this Privacy Policy or how your data
          is handled, please reach out to us at{" "}
          <a
            href="mailto:privacy@nexus.app"
            className="font-medium text-[#6247AA] underline decoration-[#6247AA]/35 underline-offset-4 transition-colors hover:text-[#2D1B4E] hover:decoration-[#2D1B4E]"
          >
            privacy@nexus.app
          </a>
          .
        </p>
      </NexusLegalSection>
    </NexusLegalLayout>
  );
}
