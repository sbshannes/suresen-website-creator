import type { Project } from "./types";

export const SURESEN_IO = {
  party: "SureSen Business Services",
  officer: "Belinda Craill",
  email: "sbsbelinda@gmail.com",
  phone: "+27 78 120 8904",
  web: "https://www.suresen.co.za/",
};

export const REGULATOR = {
  name: "Information Regulator of South Africa",
  email: "POPIAComplaints@inforegulator.org.za",
  web: "https://inforegulator.org.za/",
};

export const DEFAULT_RETENTION_MONTHS = 12;

export const RETENTION_OPTIONS = [6, 12, 24, 36] as const;

export const DEFAULT_CONSENT =
  "I consent to this business processing my name, email, and message (and phone, if I provide it) so they can reply to this enquiry. I have read the privacy notice.";

export const POPIA_ACK_KEY = "suresen-wb-popia";
export const SEED_FLAG_KEY = "suresen-wb-seeded";

export interface ResolvedPopia {
  officerName: string;
  officerEmail: string;
  retentionMonths: number;
  consentText: string;
  policyMarkdown: string;
}

export function resolvePopia(project: Project): ResolvedPopia {
  const c = project.content;
  const officerName = (c.privacyOfficerName || "").trim() || project.customerName;
  const officerEmail = (c.privacyOfficerEmail || "").trim() || c.contactEmail || SURESEN_IO.email;
  const retentionMonths = c.retentionMonths > 0 ? c.retentionMonths : DEFAULT_RETENTION_MONTHS;
  const consentText = (c.formConsentText || "").trim() || DEFAULT_CONSENT;
  const policyMarkdown =
    (c.privacyPolicy || "").trim() ||
    buildCustomerPrivacyMarkdown(project, { officerName, officerEmail, retentionMonths });
  return { officerName, officerEmail, retentionMonths, consentText, policyMarkdown };
}

export function buildCustomerPrivacyMarkdown(
  project: Project,
  opts: { officerName: string; officerEmail: string; retentionMonths: number },
): string {
  const hasForm = project.sections.contact !== false;
  const endpoint = project.content.contactEndpoint.trim();
  const operators = [
    "This website loads fonts from Google Fonts (Google LLC, United States). That request may expose your IP address to Google.",
  ];
  if (hasForm) {
    operators.push(
      endpoint
        ? `Contact form submissions are sent to the form endpoint configured for this site (${endpoint}). That provider acts as an operator and may store the message outside South Africa.`
        : "Contact form submissions open your email application and are sent to the Information Officer. No form processor is used unless one is configured.",
    );
  }

  const collect = hasForm
    ? `- Name (required)
- Email address (required)
- Telephone number (optional)
- Message (required)
- The fact and time of your POPIA consent

We do not collect special personal information through this form, and we do not knowingly collect information from children under 18. If you are under 18, please do not use the form.`
    : `This website does not include a contact form. We do not collect your name, email, or telephone number through this page. Your IP address may be processed by Google Fonts as described under operators.`;

  const purpose = hasForm
    ? `We process the information you type into the contact form so we can identify you and reply to your enquiry. That is the only purpose. We do not sell, rent, or use this information for marketing unless you later agree in writing.`
    : `This page is published so you can learn about the business. It does not collect enquiry details.`;

  const retention = hasForm
    ? `Enquiries are kept for **${opts.retentionMonths} months**, then deleted, unless a longer period is required to complete work you asked for or to meet a legal duty.`
    : `Because this site does not collect form submissions, there are no enquiry records to retain.`;

  return `**Responsible party:** ${project.websiteTitle} (${project.customerName})

**Information Officer:** ${opts.officerName} — ${opts.officerEmail}

### Purpose

${purpose}

### What we collect

${collect}

### Lawful basis

${
  hasForm
    ? "Processing is based on your **consent** (POPIA section 11) and, once we are corresponding, on taking steps toward a contract at your request."
    : "Font requests are processed as a necessary step to display this website. No other personal information is solicited."
}

### Retention

${retention}

### Operators and cross-border transfer

${operators.map((line) => `- ${line}`).join("\n")}

### Your rights

You may request access to your information, correction, deletion, or to object to processing. You may withdraw consent at any time — this will not undo a reply already sent. To exercise these rights, email the Information Officer.

You may lodge a complaint with the **${REGULATOR.name}**: ${REGULATOR.email} · ${REGULATOR.web}

### Security

This is a static website. ${
    hasForm
      ? "Messages travel by email or the form endpoint above. Do not send identity numbers, bank details, or health information through the form."
      : "Do not send identity numbers, bank details, or health information to us unsolicited."
  }

### Photographs

Event and specials galleries publish only media the business has selected. If you appear in a photograph and want it removed, contact the Information Officer.
`;
}
