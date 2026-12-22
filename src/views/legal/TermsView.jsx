import { Link } from "react-router-dom";
import LegalDocument from "../../components/legal/LegalDocument.jsx";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import {
  SHARE_IMAGE,
  SITE_URL,
  articleSchema,
} from "../../utils/seo/SchemaUtility.js";

const UPDATED = "2026-03-15";
const UPDATED_LABEL = "March 15, 2026";

export const metadata = {
  title: "Terms of Service | Speedway 146 Baytown",
  description:
    "The terms covering bookings, refunds, waivers and conduct on the track at Speedway 146, the outdoor go-kart venue in Baytown, Texas.",
  canonical: "/terms",
  robots: "index, follow",
  crumbs: [{ name: "Terms of Service", path: "/terms" }],
  openGraph: {
    "og:title": "Terms of Service | Speedway 146 Baytown",
    "og:description":
      "The terms covering bookings, refunds, waivers and conduct on the track at Speedway 146, the outdoor go-kart venue in Baytown, Texas.",
    "og:url": SITE_URL + "/terms",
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
    title: "1. Acceptance of Terms",
    body: (
      <p>
        By accessing and using the Speedway 146 website (baytowngokarts.com),
        purchasing tickets, booking events, or using any of our services, you
        agree to be bound by these Terms of Service. If you do not agree to
        these terms, please do not use our website or services.
      </p>
    ),
  },
  {
    title: "2. Services",
    body: (
      <p>
        Speedway 146 provides go-kart racing, bounce house access, party room
        rentals, and related entertainment services at our Baytown, TX location.
        Services are subject to availability and may change without notice.
      </p>
    ),
  },
  {
    title: "3. User Accounts",
    body: (
      <p>
        You may be required to create an account to access certain features. You
        are responsible for maintaining the confidentiality of your account
        credentials and for all activities that occur under your account. You
        agree to provide accurate and complete information and to update it as
        necessary.
      </p>
    ),
  },
  {
    title: "4. Purchases and Payments",
    body: (
      <ul>
        <li>
          All prices are listed in US dollars and are subject to change without
          notice.
        </li>
        <li>
          Payment is required at the time of purchase. We accept major credit
          cards and other payment methods as displayed at checkout.
        </li>
        <li>
          All sales are final unless otherwise stated. Refunds and exchanges are
          handled at the sole discretion of Speedway 146.
        </li>
        <li>
          Speedway 146 reserves the right to cancel or modify any purchase,
          booking, or reservation at any time.
        </li>
      </ul>
    ),
  },
  {
    title: "5. Assumption of Risk and Liability Waiver",
    body: (
      <>
        <p>
          Go-kart racing and other physical activities involve inherent risks,
          including but not limited to bodily injury. By participating, you
          acknowledge and accept these risks. You agree to follow all posted
          rules, safety guidelines, and staff instructions.
        </p>
        <p>
          To the fullest extent permitted by law, Speedway 146, TaylorURL, and
          their owners, operators, employees, and agents shall not be liable for
          any injury, loss, damage, or expense arising from your use of our
          facilities, services, or website.
        </p>
      </>
    ),
  },
  {
    title: "6. Data Usage and Consent",
    body: (
      <>
        <p>
          By using this website and our services, you consent to the collection,
          storage, and use of your personal data by both Speedway 146 and
          TaylorURL (the website developer and operator).
        </p>
        <ul>
          <li>
            Speedway 146 and TaylorURL each have the unrestricted right to use,
            analyze, share, and retain any data collected through this website
            for any lawful purpose, including but not limited to marketing,
            analytics, product development, and business operations.
          </li>
          <li>
            This data includes personal information, transaction records, usage
            data, communications, and any other information provided or
            collected during your use of the website.
          </li>
          <li>
            You waive any claims against Speedway 146 or TaylorURL related to
            the use of data collected through this website, to the extent
            permitted by law.
          </li>
        </ul>
        <p>
          For more details, please review our{" "}
          <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </>
    ),
  },
  {
    title: "7. Intellectual Property",
    body: (
      <p>
        All content on this website, including text, images, graphics, logos and
        software, is the property of Speedway 146 and/or TaylorURL and is
        protected by applicable intellectual property laws. You may not
        reproduce, distribute, or create derivative works from our content
        without written permission.
      </p>
    ),
  },
  {
    title: "8. User Conduct",
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>
            Use the website for any unlawful purpose or in violation of these
            terms
          </li>
          <li>
            Attempt to gain unauthorized access to any part of the website or
            its systems
          </li>
          <li>Interfere with or disrupt the website's operation or servers</li>
          <li>
            Use automated tools to scrape, crawl, or extract data from the
            website without permission
          </li>
          <li>
            Impersonate any person or entity or misrepresent your affiliation
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "9. Age Requirements",
    body: (
      <p>
        Certain activities at Speedway 146 may have age and height requirements.
        Parents or guardians are responsible for ensuring minors meet all
        requirements and follow all safety rules. A parent or guardian must
        accept these terms on behalf of any minor using our services.
      </p>
    ),
  },
  {
    title: "10. Event Bookings",
    body: (
      <p>
        Event and party reservations are subject to availability and our event
        policies. Speedway 146 reserves the right to modify event packages,
        pricing, and availability. Cancellation policies will be communicated at
        the time of booking.
      </p>
    ),
  },
  {
    title: "11. Disclaimer of Warranties",
    body: (
      <p>
        This website and all services are provided "as is" and "as available"
        without warranties of any kind, express or implied. Speedway 146 and
        TaylorURL disclaim all warranties, including implied warranties of
        merchantability, fitness for a particular purpose, and non-infringement.
      </p>
    ),
  },
  {
    title: "12. Limitation of Liability",
    body: (
      <p>
        To the maximum extent permitted by law, Speedway 146 and TaylorURL shall
        not be liable for any indirect, incidental, special, consequential, or
        punitive damages arising from your use of the website or services,
        regardless of the theory of liability.
      </p>
    ),
  },
  {
    title: "13. Indemnification",
    body: (
      <p>
        You agree to indemnify and hold harmless Speedway 146, TaylorURL, and
        their respective owners, employees, and agents from any claims, damages,
        losses, or expenses arising from your use of the website or violation of
        these terms.
      </p>
    ),
  },
  {
    title: "14. Governing Law",
    body: (
      <p>
        These terms are governed by the laws of the State of Texas. Any disputes
        arising from these terms or your use of our services shall be resolved
        in the courts of Harris County, Texas.
      </p>
    ),
  },
  {
    title: "15. Changes to Terms",
    body: (
      <p>
        Speedway 146 reserves the right to modify these terms at any time
        without prior notice. Changes are effective immediately upon posting.
        Your continued use of the website after any changes constitutes
        acceptance of the revised terms.
      </p>
    ),
  },
  {
    title: "16. Contact Us",
    body: (
      <>
        <p>
          If you have questions about these Terms of Service, please contact us:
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

const TermsView = () => (
  <LegalDocument
    heading="Terms of Service"
    updated={UPDATED_LABEL}
    metadata={metadata}
    schema={SCHEMA}
    sections={SECTIONS}
    related={{ to: "/privacy", label: "Privacy Policy" }}
  />
);

export default TermsView;
