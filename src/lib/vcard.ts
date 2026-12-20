/**
 * Fiche contact vCard 3.0 (format lu par iOS, Android et les messageries).
 * Utilisée en démonstration ; en production, la vCard est produite par le backend.
 */
export type VCardInput = {
  firstName: string;
  lastName: string;
  organization?: string | undefined;
  title?: string | undefined;
  phone?: string | undefined;
  whatsapp?: string | undefined;
  email?: string | undefined;
  website?: string | undefined;
  address?:
    | { line?: string | undefined; city?: string | undefined; country?: string | undefined }
    | undefined;
  note?: string | undefined;
  cardUrl?: string | undefined;
};

/** Échappe les caractères spéciaux d'une valeur vCard (RFC 2426). */
function escape(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

/** Replie les lignes de plus de 75 octets (exigence du format). */
function fold(line: string) {
  const parts: string[] = [];
  let rest = line;
  while (new TextEncoder().encode(rest).length > 75) {
    let cut = 74;
    while (new TextEncoder().encode(rest.slice(0, cut)).length > 74) cut -= 1;
    parts.push(rest.slice(0, cut));
    rest = ` ${rest.slice(cut)}`;
  }
  parts.push(rest);
  return parts.join('\r\n');
}

export function buildVCard(input: VCardInput): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escape(input.lastName)};${escape(input.firstName)};;;`,
    `FN:${escape(`${input.firstName} ${input.lastName}`.trim())}`,
  ];
  if (input.organization) lines.push(`ORG:${escape(input.organization)}`);
  if (input.title) lines.push(`TITLE:${escape(input.title)}`);
  if (input.phone) lines.push(`TEL;TYPE=CELL,VOICE:${input.phone}`);
  if (input.whatsapp && input.whatsapp !== input.phone)
    lines.push(`TEL;TYPE=CELL:${input.whatsapp}`);
  if (input.email) lines.push(`EMAIL;TYPE=INTERNET,WORK:${escape(input.email)}`);
  if (input.website) lines.push(`URL:${escape(input.website)}`);
  if (input.address && (input.address.line || input.address.city || input.address.country)) {
    const { line = '', city = '', country = '' } = input.address;
    lines.push(`ADR;TYPE=WORK:;;${escape(line)};${escape(city)};;;${escape(country)}`);
  }
  if (input.note) lines.push(`NOTE:${escape(input.note)}`);
  if (input.cardUrl) lines.push(`URL;TYPE=KAYCONNECT:${escape(input.cardUrl)}`);
  lines.push('END:VCARD');
  return `${lines.map(fold).join('\r\n')}\r\n`;
}
