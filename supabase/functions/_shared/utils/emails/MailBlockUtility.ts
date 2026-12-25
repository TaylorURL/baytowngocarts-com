import {
  BODY,
  COLORS,
  DISPLAY,
  PRODUCTS,
} from "../../constants/emails/MailConstants.ts";
import type { Block } from "../../models/emails/Mail.ts";
import { cents, dollars, escapeHtml, formatDay } from "./MailFormatUtility.ts";

const ACCOUNT_FINE = "One use, on the account this was sent to.";

function button(
  label: string,
  url: string,
  tone: "race" | "dark" = "race",
): string {
  const background = tone === "race" ? COLORS.race600 : COLORS.asphalt900;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;"><tr><td align="center" bgcolor="${background}" style="background:${background};border-radius:6px;mso-padding-alt:16px 36px;">
<a href="${escapeHtml(url)}" target="_blank" style="display:inline-block;padding:16px 36px;font-family:${DISPLAY};font-size:22px;line-height:24px;letter-spacing:1.5px;text-transform:uppercase;color:#ffffff;text-decoration:none;border-radius:6px;">${escapeHtml(label)} &rarr;</a>
</td></tr></table>`;
}

export function checkerStrip(): string {
  // Percent widths, so the strip narrows on a phone instead of holding the email at 600px.
  const cell = (dark: boolean) => {
    const color = dark ? COLORS.asphalt950 : "#ffffff";
    return `<td height="10" bgcolor="${color}" style="width:2.5%;height:10px;font-size:0;line-height:0;background:${color};">&nbsp;</td>`;
  };
  const row = (offset: number) =>
    `<tr>${Array.from({ length: 40 }, (_, i) => cell((i + offset) % 2 === 0)).join("")}</tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;table-layout:fixed;">${row(0)}${row(1)}</table>`;
}

export function blockHtml(block: Block): string {
  const p = `margin:0 0 22px;font-family:${BODY};font-size:17px;line-height:27px;color:${COLORS.asphalt700};`;
  switch (block.type) {
    case "p":
      return `<p style="${p}">${escapeHtml(block.text)}</p>`;
    case "button":
      return `<div style="margin:6px 0 30px;">${button(block.label, block.url)}</div>`;
    case "cart": {
      if (!block.items.length) return "";
      const rows = block.items
        .map((line) => {
          const product = PRODUCTS[line.id];
          return `<tr>
<td style="padding:14px 0;border-top:1px solid ${COLORS.line};font-family:${BODY};">
<div style="font-size:16px;line-height:22px;font-weight:700;color:${COLORS.asphalt900};">${escapeHtml(product.name)}</div>
<div style="font-size:14px;line-height:20px;color:${COLORS.asphalt400};">${escapeHtml(product.detail)} &middot; ${line.quantity} &times; ${dollars(product.price)}</div>
</td>
<td align="right" valign="top" style="padding:14px 0 14px 12px;border-top:1px solid ${COLORS.line};font-family:${DISPLAY};font-size:24px;line-height:24px;color:${COLORS.asphalt900};white-space:nowrap;">${dollars(product.price * line.quantity)}</td>
</tr>`;
        })
        .join("");
      const subtotal = block.items.reduce(
        (sum, line) => sum + PRODUCTS[line.id].price * line.quantity,
        0,
      );
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
<tr><td colspan="2" style="padding:0 0 8px;font-family:${DISPLAY};font-size:16px;letter-spacing:2px;text-transform:uppercase;color:${COLORS.race600};">Your cart</td></tr>
${rows}
<tr><td style="padding:14px 0 0;border-top:2px solid ${COLORS.asphalt900};font-family:${BODY};font-size:14px;line-height:20px;color:${COLORS.asphalt400};">Subtotal, before tax and fees</td>
<td align="right" style="padding:14px 0 0 12px;border-top:2px solid ${COLORS.asphalt900};font-family:${DISPLAY};font-size:28px;line-height:28px;color:${COLORS.asphalt900};white-space:nowrap;">${dollars(subtotal)}</td></tr>
</table>`;
    }
    case "order": {
      const rows = block.order.items
        .map(
          (item) => `<tr>
<td style="padding:14px 0;border-top:1px solid ${COLORS.line};font-family:${BODY};">
<div style="font-size:16px;line-height:22px;font-weight:700;color:${COLORS.asphalt900};">${escapeHtml(item.product_name)}</div>
<div style="font-size:14px;line-height:20px;color:${COLORS.asphalt400};">${item.quantity} &times; ${cents(item.price)}</div>
</td>
<td align="right" valign="top" style="padding:14px 0 14px 12px;border-top:1px solid ${COLORS.line};font-family:${DISPLAY};font-size:24px;line-height:24px;color:${COLORS.asphalt900};white-space:nowrap;">${cents(item.price * item.quantity)}</td>
</tr>`,
        )
        .join("");
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
<tr><td colspan="2" style="padding:0 0 2px;font-family:${DISPLAY};font-size:16px;letter-spacing:2px;text-transform:uppercase;color:${COLORS.race600};">Order ${escapeHtml(block.order.number)}</td></tr>
<tr><td colspan="2" style="padding:0 0 8px;font-family:${BODY};font-size:14px;line-height:20px;color:${COLORS.asphalt400};">Placed ${escapeHtml(formatDay(block.order.placedAt))}</td></tr>
${rows}
<tr><td style="padding:14px 0 0;border-top:2px solid ${COLORS.asphalt900};font-family:${BODY};font-size:14px;line-height:20px;color:${COLORS.asphalt400};">Total paid, with tax and fees</td>
<td align="right" style="padding:14px 0 0 12px;border-top:2px solid ${COLORS.asphalt900};font-family:${DISPLAY};font-size:28px;line-height:28px;color:${COLORS.asphalt900};white-space:nowrap;">${cents(block.order.total)}</td></tr>
</table>`;
    }
    case "offer":
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
<tr><td bgcolor="${COLORS.asphalt900}" style="background:${COLORS.asphalt900};border-radius:10px;padding:28px 24px;" align="center">
<div style="font-family:${DISPLAY};font-size:14px;letter-spacing:3px;text-transform:uppercase;color:${COLORS.caution};">Your deal</div>
<div style="font-family:${DISPLAY};font-size:72px;line-height:72px;color:#ffffff;margin:6px 0 4px;">${block.offer.percentOff}<span style="color:${COLORS.race500};">%</span> OFF</div>
<div style="font-family:${BODY};font-size:15px;line-height:22px;color:${COLORS.asphalt300};margin:0 0 22px;">Good through ${escapeHtml(formatDay(block.offer.expiresAt))}</div>
${button(`Claim my ${block.offer.percentOff}% off`, block.url)}
<div style="font-family:${BODY};font-size:14px;line-height:21px;color:${COLORS.asphalt300};margin:20px 0 0;">Or enter <span style="font-family:'Courier New',Courier,monospace;font-size:16px;font-weight:bold;letter-spacing:2px;color:#ffffff;background:${COLORS.asphalt700};padding:3px 8px;border-radius:4px;">${escapeHtml(block.offer.code)}</span> at checkout.<br>${escapeHtml(block.fine ?? ACCOUNT_FINE)}</div>
</td></tr></table>`;
    case "special":
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
<tr><td style="border-left:6px solid ${COLORS.caution};background:${COLORS.page};padding:18px 20px;">
<div style="font-family:${DISPLAY};font-size:14px;letter-spacing:2.5px;text-transform:uppercase;color:${COLORS.race600};">Unlimited racing</div>
<div style="font-family:${DISPLAY};font-size:30px;line-height:32px;color:${COLORS.asphalt900};margin:4px 0;">2.5 hours unlimited &middot; $49.99</div>
<div style="font-family:${BODY};font-size:15px;line-height:22px;color:${COLORS.asphalt700};">Per person, plus tax, any day we're open. Adult or kid karts. Wristband time starts when it's issued.</div>
</td></tr></table>`;
    case "hours":
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;">
<tr><td colspan="2" style="padding:0 0 8px;font-family:${DISPLAY};font-size:16px;letter-spacing:2px;text-transform:uppercase;color:${COLORS.race600};">Track hours</td></tr>
${block.rows
  .map(
    ([days, time]) =>
      `<tr><td style="padding:6px 0;border-top:1px solid ${COLORS.line};font-family:${BODY};font-size:15px;line-height:22px;font-weight:700;color:${COLORS.asphalt900};">${escapeHtml(days)}</td><td align="right" style="padding:6px 0;border-top:1px solid ${COLORS.line};font-family:${BODY};font-size:15px;line-height:22px;color:${COLORS.asphalt700};">${escapeHtml(time)}</td></tr>`,
  )
  .join("")}
<tr><td colspan="2" style="padding:6px 0 0;border-top:1px solid ${COLORS.line};font-family:${BODY};font-size:14px;line-height:21px;color:${COLORS.asphalt400};">${escapeHtml(block.note)}</td></tr>
</table>`;
  }
}

export function blockText(block: Block): string {
  switch (block.type) {
    case "p":
      return block.text;
    case "button":
      return `${block.label}: ${block.url}`;
    case "cart": {
      if (!block.items.length) return "";
      const lines = block.items.map((line) => {
        const product = PRODUCTS[line.id];
        return `- ${product.name}, ${line.quantity} × ${dollars(product.price)} = ${dollars(product.price * line.quantity)}`;
      });
      const subtotal = block.items.reduce(
        (sum, line) => sum + PRODUCTS[line.id].price * line.quantity,
        0,
      );
      return `YOUR CART\n${lines.join("\n")}\nSubtotal, before tax and fees: ${dollars(subtotal)}`;
    }
    case "order": {
      const lines = block.order.items.map(
        (item) =>
          `- ${item.product_name}, ${item.quantity} × ${cents(item.price)} = ${cents(item.price * item.quantity)}`,
      );
      return `ORDER ${block.order.number}\nPlaced ${formatDay(block.order.placedAt)}\n${lines.join("\n")}\nTotal paid, with tax and fees: ${cents(block.order.total)}`;
    }
    case "offer":
      return `${block.offer.percentOff}% OFF, good through ${formatDay(block.offer.expiresAt)}\nClaim it: ${block.url}\nOr enter ${block.offer.code} at checkout. ${block.fine ?? ACCOUNT_FINE}`;
    case "special":
      return "UNLIMITED RACING: 2.5 hours unlimited, $49.99 per person plus tax, any day we're open.";
    case "hours":
      return `TRACK HOURS\n${block.rows.map(([days, time]) => `${days}: ${time}`).join("\n")}\n${block.note}`;
  }
}
