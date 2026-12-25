/* Pure: returns each email's subject, HTML and text. Tables and inline styles, with system font fallbacks, for Outlook and Gmail. */

import {
  ASSETS,
  BODY,
  BUSINESS,
  COLORS,
  DISPLAY,
  SITE_URL,
} from "../../constants/emails/MailConstants.ts";
import type { Email, EmailInput } from "../../models/emails/Mail.ts";
import {
  blockHtml,
  blockText,
  checkerStrip,
} from "../../utils/emails/MailBlockUtility.ts";
import { contentFor } from "../../utils/emails/MailContentUtility.ts";
import { escapeHtml } from "../../utils/emails/MailFormatUtility.ts";

export { SITE_URL };
export {
  CHECKOUT_KINDS,
  KINDS,
  OFFER_KINDS,
  ORDER_KIND,
  SIGNUP_KIND,
} from "../../models/emails/Mail.ts";
export type {
  CartLine,
  Email,
  EmailInput,
  EmailKind,
  Kind,
  MailKind,
  Offer,
  OrderSummary,
} from "../../models/emails/Mail.ts";
export {
  centralHour,
  formatDay,
  novemberOpen,
  siteUrl,
} from "../../utils/emails/MailFormatUtility.ts";

const PROMO_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** A code that is hard to guess and hard to misread: the alphabet leaves out look-alike characters. */
export function newPromoCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let suffix = "";
  for (const byte of bytes)
    suffix += PROMO_ALPHABET[byte % PROMO_ALPHABET.length];
  return `RACE-${suffix}`;
}

export function renderEmail(input: EmailInput): Email {
  const content = contentFor(input);
  const unsubscribeUrl = input.unsubscribeUrl ?? null;
  const unsubscribe = unsubscribeUrl
    ? `<br><a href="${escapeHtml(unsubscribeUrl)}" target="_blank" style="color:${COLORS.asphalt300};text-decoration:underline;">Unsubscribe</a>`
    : "";
  const body = content.blocks.map(blockHtml).join("\n");
  const social = BUSINESS.social
    .map(
      ([label, url]) =>
        `<a href="${escapeHtml(url)}" target="_blank" style="color:#ffffff;text-decoration:none;font-family:${DISPLAY};font-size:16px;letter-spacing:1.5px;text-transform:uppercase;">${label}</a>`,
    )
    .join(
      `<span style="color:${COLORS.asphalt400};">&nbsp;&nbsp;/&nbsp;&nbsp;</span>`,
    );

  const html = `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(content.subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;700&family=Bebas+Neue&display=swap" rel="stylesheet">
<style>
  body { margin:0; padding:0; }
  img { border:0; display:block; }
  @media (max-width:620px) {
    .px { padding-left:22px !important; padding-right:22px !important; }
    .h1 { font-size:40px !important; line-height:42px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${COLORS.asphalt950};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${COLORS.asphalt950};">${escapeHtml(content.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.asphalt950}" style="background:${COLORS.asphalt950};">
<tr><td align="center" style="padding:0 0 32px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">

<tr><td align="center" bgcolor="${COLORS.asphalt900}" style="background:${COLORS.asphalt900};padding:26px 24px 20px;">
<a href="${SITE_URL}" target="_blank"><img src="${ASSETS}/logo.png" width="96" height="105" alt="Speedway 146" style="width:96px;height:auto;margin:0 auto;"></a>
<div style="font-family:${DISPLAY};font-size:14px;letter-spacing:3px;text-transform:uppercase;color:${COLORS.asphalt300};margin:12px 0 0;">Go-kart racing &middot; Baytown, TX</div>
</td></tr>
<tr><td>${checkerStrip()}</td></tr>
<tr><td><a href="${SITE_URL}" target="_blank"><img src="${content.hero.src}" width="600" alt="${escapeHtml(content.hero.alt)}" style="width:100%;max-width:600px;height:auto;"></a></td></tr>

<tr><td class="px" bgcolor="${COLORS.chalk}" style="background:${COLORS.chalk};padding:36px 44px 12px;">
<div style="font-family:${DISPLAY};font-size:17px;letter-spacing:3px;text-transform:uppercase;color:${COLORS.race600};margin:0 0 6px;">${escapeHtml(content.eyebrow)}</div>
<h1 class="h1" style="margin:0 0 18px;font-family:${DISPLAY};font-weight:400;font-size:50px;line-height:50px;letter-spacing:0.5px;text-transform:uppercase;color:${COLORS.asphalt900};">${escapeHtml(content.heading)}</h1>
${body}
</td></tr>
<tr><td class="px" bgcolor="${COLORS.chalk}" style="background:${COLORS.chalk};padding:0 44px 36px;">
<p style="margin:16px 0 0;padding:18px 0 0;border-top:1px solid ${COLORS.line};font-family:${BODY};font-size:15px;line-height:23px;color:${COLORS.asphalt700};">${escapeHtml(content.signoff)}<br><strong style="color:${COLORS.asphalt900};">The Speedway 146 crew</strong></p>
</td></tr>

<tr><td height="6" bgcolor="${COLORS.race600}" style="height:6px;font-size:0;line-height:0;background:${COLORS.race600};">&nbsp;</td></tr>
<tr><td class="px" align="center" bgcolor="${COLORS.asphalt900}" style="background:${COLORS.asphalt900};padding:28px 32px;">
<div style="margin:0 0 14px;">${social}</div>
<div style="font-family:${BODY};font-size:14px;line-height:22px;color:${COLORS.asphalt300};">
<a href="${BUSINESS.directions}" target="_blank" style="color:${COLORS.asphalt300};text-decoration:none;">${escapeHtml(BUSINESS.address)}</a><br>
<a href="${BUSINESS.phoneTel}" style="color:${COLORS.asphalt300};text-decoration:none;">${escapeHtml(BUSINESS.phone)}</a> &middot; <a href="${SITE_URL}" target="_blank" style="color:${COLORS.asphalt300};text-decoration:none;">baytowngokarts.com</a>
</div>
<div style="font-family:${BODY};font-size:12px;line-height:19px;color:${COLORS.asphalt400};margin:16px 0 0;">${escapeHtml(content.reason)}${unsubscribe}</div>
</td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    content.eyebrow.toUpperCase(),
    content.heading,
    "",
    ...content.blocks
      .map(blockText)
      .filter(Boolean)
      .flatMap((paragraph) => [paragraph, ""]),
    content.signoff,
    "The Speedway 146 crew",
    "",
    "--",
    `${BUSINESS.name} · ${BUSINESS.address} · ${BUSINESS.phone}`,
    SITE_URL,
    content.reason,
    ...(unsubscribeUrl ? [`Unsubscribe: ${unsubscribeUrl}`] : []),
  ].join("\n");

  return { subject: content.subject, html, text };
}
