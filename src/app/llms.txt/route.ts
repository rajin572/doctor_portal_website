import { SITE, absoluteUrl, allowIndexing } from "@/lib/seo/site";

/* llms.txt: a short, plain summary for AI assistants. A stub on non-live copies. */
export const dynamic = "force-static";

export function GET() {
  const body = allowIndexing()
    ? `# ${SITE.name}

> ${SITE.description}

${SITE.name} is a private admin portal. Everything except the sign-in page needs an admin account, so there are no public doctor or patient pages.

## What it does

- Doctors: list with search, specialization and hospital filters, join date range and pagination; add, edit and delete.
- Patients: list with search and filters for condition, doctor, gender and admission date; add, edit, assign and unassign a doctor.
- Deleting a doctor first shows which patients will become unassigned. Patients are never deleted with a doctor.
- Dashboard: totals, admissions trend, patients by condition, patients per doctor and doctors by specialization.
- Pages are rendered on the server, filters live in the URL, and the session is an httpOnly cookie.

## Links

- [Sign in](${absoluteUrl("/login")})
- [Website source code](${SITE.repos.website})
- [API source code](${SITE.repos.api})
`
    : `# ${SITE.name}\n\nThis is a test copy and is not meant to be indexed.\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
