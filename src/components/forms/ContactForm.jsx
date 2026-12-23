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

/* Runs from the served page, so a send works before the app's scripts arrive. The mail is built here
   because Chromium turns "+" and "&" into spaces and line breaks when it sends a form to a mailto address.
   `live` hands the form over to React; `sent` tells it that the mail app was already opened. */
const EARLY_SEND = `(function (form) {
  form.addEventListener("submit", function (event) {
    if (form.live) return;
    event.preventDefault();
    form.sent = true;
    var lines = [];
    new FormData(form).forEach(function (value, name) {
      if (value) lines.push(name + ": " + value);
    });
    location.href = form.action + "&body=" + encodeURIComponent(lines.join("\\n"));
  });
})(document.currentScript.previousElementSibling);`;

/* The fields hold their own values, so what is typed before the scripts arrive is kept.
   The action is for a browser that runs no scripts at all. */
const ContactForm = () => {
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    formRef.current.live = true;
    if (formRef.current.sent) setSubmitted(true);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(e.currentTarget));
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
      <form
        ref={formRef}
        action={`mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent("Speedway 146 Inquiry")}`}
        method="post"
        encType="text/plain"
        onSubmit={handleSubmit}
        className="mt-8 grid gap-6 sm:grid-cols-2"
      >
        <Field id="name" label="Full name">
          <input
            type="text"
            id="name"
            name="name"
            autoComplete="name"
            required
          />
        </Field>
        <Field id="email" label="Email">
          <input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            required
          />
        </Field>
        <Field id="phone" label="Phone">
          <input
            type="tel"
            id="phone"
            name="phone"
            autoComplete="tel"
            required
          />
        </Field>
        <Field id="eventDate" label="Date in mind (optional)">
          <input type="date" id="eventDate" name="eventDate" />
        </Field>
        <div className="sm:col-span-2">
          <Field id="eventType" label="What's it for?">
            <select id="eventType" name="eventType" required>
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
            <textarea id="message" name="message" rows={5} />
          </Field>
        </div>
        <Button type="submit" className="sm:col-span-2 sm:justify-self-start">
          Send request
        </Button>
      </form>
      <script dangerouslySetInnerHTML={{ __html: EARLY_SEND }} />
    </>
  );
};

export default ContactForm;
