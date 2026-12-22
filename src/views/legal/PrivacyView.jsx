import LegalDocument from "../../components/legal/LegalDocument.jsx";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import {
  SHARE_IMAGE,
  SITE_URL,
  articleSchema,
} from "../../utils/seo/SchemaUtility.js";

const UPDATED = "2026-11-18";
const UPDATED_LABEL = "November 18, 2026";

export const metadata = {
  title: "Privacy Policy | Speedway 146 Baytown",
  description:
    "What Speedway 146 collects when you browse or book, how long it is kept, who it is shared with, and how to ask for it to be deleted.",
  canonical: "/privacy",
  robots: "index, follow",
  crumbs: [{ name: "Privacy Policy", path: "/privacy" }],
  openGraph: {
    "og:title": "Privacy Policy | Speedway 146 Baytown",
    "og:description":
      "What Speedway 146 collects when you browse or book, how long it is kept, who it is shared with, and how to ask for it to be deleted.",
    "og:url": SITE_URL + "/privacy",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const SCHEMA = [
  articleSchema({
    title: metadata.title,
    description: metadata.description,
    path: metadata.canonical,
    updated: UPDATED,
  }),
];

const SECTIONS = [
  {
    title: "1. Introduction",
    body: (
      <>
        <p>
          This Privacy Policy explains how Speedway 146 ("we," "us," or "our")
          and TaylorURL ("website operator," "developer") collect, use,
          disclose, and protect your personal information when you visit our
          website at baytowngokarts.com, use our services, or interact with us
          in any way.
        </p>
        <p>
          By accessing or using our website and services, you agree to the
          collection and use of information in accordance with this policy.
        </p>
      </>
    ),
  },
  {
    title: "2. Information We Collect",
    body: (
      <>
        <p>We may collect the following types of information:</p>
        <ul>
          <li>
            <strong>Personal Information:</strong> Name, email address, phone
            number, mailing address, and payment information when you make a
            purchase or contact us.
          </li>
          <li>
            <strong>Account Information:</strong> Username, password, and
            profile details when you create an account.
          </li>
          <li>
            <strong>Email Sign-Ups:</strong> If you enter your email address to
            get our 10% off code, we keep that address, the page and time you
            signed up, the code we sent and whether it has been used, and
            whether you have unsubscribed. We use it to email you the code and,
            after that, deals and news from the track. To stop abuse of the form
            we also keep a scrambled (hashed) form of the network address the
            sign-up came from, for one day.
          </li>
          <li>
            <strong>Transaction Data:</strong> Records of purchases, bookings,
            event reservations, and payment history.
          </li>
          <li>
            <strong>Usage Data:</strong> Browser type, IP address, device
            information, pages visited, time spent on pages, referring URLs, and
            other analytics data.
          </li>
          <li>
            <strong>Communications:</strong> Messages, inquiries, and feedback
            you send us through contact forms, email, or other channels.
          </li>
          <li>
            <strong>Cookies and Tracking:</strong> We use cookies, web beacons,
            and similar technologies to collect information about your browsing
            behavior.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "3. How We Use Your Information",
    body: (
      <>
        <p>
          Speedway 146 and TaylorURL may use your information for any lawful
          purpose, including but not limited to:
        </p>
        <ul>
          <li>Processing transactions and managing your account</li>
          <li>Providing, maintaining, and improving our services</li>
          <li>
            Communicating with you about promotions, events, updates, and offers
          </li>
          <li>Personalizing your experience on our website</li>
          <li>Analytics, research, and business intelligence purposes</li>
          <li>Marketing, advertising, and promotional activities</li>
          <li>Developing new products, services, or features</li>
          <li>Enforcing our terms and complying with legal obligations</li>
          <li>
            Any other purpose at the discretion of Speedway 146 or TaylorURL
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "4. Data Sharing and Disclosure",
    body: (
      <>
        <p>We may share your information with:</p>
        <ul>
          <li>
            <strong>Speedway 146:</strong> As the business operator, Speedway
            146 has full access to and rights over all data collected through
            this website.
          </li>
          <li>
            <strong>TaylorURL:</strong> As the website developer and operator,
            TaylorURL has full access to and rights over all data collected
            through this website, including the right to use such data for any
            lawful business purpose.
          </li>
          <li>
            <strong>Service Providers:</strong> Third-party vendors who help us
            operate our website, process payments, send communications, or
            provide other services.
          </li>
          <li>
            <strong>Legal Requirements:</strong> When required by law,
            regulation, or legal process.
          </li>
          <li>
            <strong>Business Transfers:</strong> In connection with a merger,
            acquisition, or sale of assets.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "5. Data Retention",
    body: (
      <p>
        We retain your personal information for as long as necessary to fulfill
        the purposes outlined in this policy, or as required by law. Speedway
        146 and TaylorURL reserve the right to retain data indefinitely for
        business, analytical, or archival purposes.
      </p>
    ),
  },
  {
    title: "6. Cookies and Tracking Technologies",
    body: (
      <p>
        We use cookies and similar technologies to enhance your experience,
        analyze usage patterns, and deliver targeted content. Your browser also
        remembers whether you closed or answered the email sign-up offer, so we
        don't show it again. You may adjust your browser settings to refuse
        cookies, but some features of our website may not function properly
        without them.
      </p>
    ),
  },
  {
    title: "7. Third-Party Links",
    body: (
      <p>
        Our website may contain links to third-party websites. We are not
        responsible for the privacy practices or content of those sites. We
        encourage you to review their privacy policies before providing any
        personal information.
      </p>
    ),
  },
  {
    title: "8. Children's Privacy",
    body: (
      <p>
        Our services are intended for a general audience. We do not knowingly
        collect personal information from children under 13 without parental
        consent. If you believe we have collected information from a child under
        13, please contact us so we can take appropriate action.
      </p>
    ),
  },
  {
    title: "9. Security",
    body: (
      <p>
        We implement reasonable security measures to protect your personal
        information. However, no method of transmission over the internet or
        electronic storage is completely secure, and we cannot guarantee
        absolute security.
      </p>
    ),
  },
  {
    title: "10. Your Rights",
    body: (
      <p>
        Depending on your jurisdiction, you may have the right to access,
        correct, delete, or restrict the processing of your personal
        information. To exercise these rights, please contact us using the
        information below. Note that Speedway 146 and TaylorURL reserve the
        right to retain and use data as permitted by applicable law. Every
        marketing email we send, including cart reminders and offers, carries an
        unsubscribe link, and using it stops all of them for your account and
        your email address.
      </p>
    ),
  },
  {
    title: "11. Changes to This Policy",
    body: (
      <p>
        We may update this Privacy Policy at any time without prior notice.
        Changes are effective immediately upon posting to this page. Your
        continued use of our website after changes constitutes acceptance of the
        updated policy.
      </p>
    ),
  },
  {
    title: "12. Contact Us",
    body: (
      <>
        <p>
          If you have questions about this Privacy Policy, please contact us:
        </p>
        <ul>
          <li>Email: {CONTACT_INFO.email}</li>
          <li>Phone: {CONTACT_INFO.phone}</li>
          <li>Address: {CONTACT_INFO.address}</li>
        </ul>
      </>
    ),
  },
];

const PrivacyView = () => (
  <LegalDocument
    heading="Privacy Policy"
    updated={UPDATED_LABEL}
    metadata={metadata}
    schema={SCHEMA}
    sections={SECTIONS}
    related={{ to: "/terms", label: "Terms of Service" }}
  />
);

export default PrivacyView;
