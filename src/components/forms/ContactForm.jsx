import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button.jsx";
import Field from "../ui/Field.jsx";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import { UNLIMITED_WRISTBAND_SPECIAL } from "../../constants/promos/SpecialConstants.js";

const EMAIL_LINK = (
  <a
    href={CONTACT_INFO.emailMailto}
    className="break-words font-semibold text-[var(--fg-default)] underline underline-offset-4 hover:decoration-2"
  >
    {CONTACT_INFO.email}
  </a>
);

/* Takes focus, because the button that opened it is gone. */
const Ready = () => {
  const headingRef = useRef(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <div
      role="status"
      className="mt-8 border-t-4 border-race-600 bg-white p-6 sm:p-8"
    >
      <h3 ref={headingRef} tabIndex={-1} className="text-block outline-none">
        Your email is ready to send
      </h3>
      <p className="mt-4 text-lg leading-relaxed text-[var(--fg-muted)]">
        Press send in your mail app to send it to us. If it didn't open, write
        directly to {EMAIL_LINK}.
      </p>
    </div>
  );
};

const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    eventDate: "",
    eventType: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Speedway 146 Inquiry: ${formData.eventType || "General"}, ${formData.name}`,
    );
    const body = encodeURIComponent(
      [
        `Name: ${formData.name}`,
        `Email: ${formData.email}`,
        `Phone: ${formData.phone}`,
        `Preferred Date: ${formData.eventDate || "Not specified"}`,
        `Inquiry Type: ${formData.eventType || "Not specified"}`,
        formData.message ? `\nMessage:\n${formData.message}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );
    window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  if (submitted) return <Ready />;

  return (
    <>
      <p className="mt-5 max-w-[36rem] text-lg leading-relaxed text-[var(--fg-muted)]">
        Send request opens an email in your mail app with these details filled
        in. You can also write to {EMAIL_LINK}.
      </p>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-6 sm:grid-cols-2">
        <Field id="name" label="Full name">
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            required
            value={formData.name}
            onChange={handleChange}
          />
        </Field>
        <Field id="email" label="Email">
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
          />
        </Field>
        <Field id="phone" label="Phone">
          <input
            type="tel"
            id="phone"
            name="phone"
            autoComplete="tel"
            required
            value={formData.phone}
            onChange={handleChange}
          />
        </Field>
        <Field id="eventDate" label="Date in mind (optional)">
          <input
            type="date"
            id="eventDate"
            name="eventDate"
            value={formData.eventDate}
            onChange={handleChange}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field id="eventType" label="What's it for?">
            <select
              id="eventType"
              name="eventType"
              required
              value={formData.eventType}
              onChange={handleChange}
            >
              <option value="">Pick one</option>
              <option value="birthday-party">
                Birthday Party (Party Room)
              </option>
              <option value="corporate-event">Corporate / Team Outing</option>
              {UNLIMITED_WRISTBAND_SPECIAL.isOffered && (
                <option value="unlimited-wristband">
                  Unlimited Racing Wristband
                </option>
              )}
              <option value="bounce-rental">
                Off-Site Bounce House Rental
              </option>
              <option value="general">General Question</option>
              <option value="other">Other</option>
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field
            id="message"
            label="Anything we should know (optional)"
            hint="Guest count, ages, time of day, allergies, special requests"
          >
            <textarea
              id="message"
              name="message"
              rows={5}
              value={formData.message}
              onChange={handleChange}
            />
          </Field>
        </div>
        <Button type="submit" className="sm:col-span-2 sm:justify-self-start">
          Send request
        </Button>
      </form>
    </>
  );
};

export default ContactForm;
