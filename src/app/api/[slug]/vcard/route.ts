import { db } from "@/lib/db";
import { buildVCard, toProfileViewData } from "@/lib/profile";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { slug } = await params;
  const profile = await db.profile.findUnique({ where: { slug } });
  if (!profile || !profile.published) {
    return new Response("Profile not found", { status: 404 });
  }

  const content = buildVCard(toProfileViewData(profile));
  return new Response(content, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug}.vcf"`,
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
