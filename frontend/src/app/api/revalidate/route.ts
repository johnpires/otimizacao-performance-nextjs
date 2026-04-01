import { revalidateTag, revalidatePath } from "next/cache";
import { NextRequest } from "next/server";

/**
 * Endpoint de revalidação on-demand.
 * Usado por webhooks do CMS/admin quando um produto é atualizado.
 *
 * POST /api/revalidate
 * Body: { tag?: string, path?: string, secret: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tag, path, secret } = body;

    // Verificação de segurança
    if (secret !== process.env.REVALIDATE_SECRET) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!tag && !path) {
      return Response.json(
        { error: "Provide either tag or path" },
        { status: 400 }
      );
    }

    if (tag) {
      revalidateTag(tag);
    }

    if (path) {
      revalidatePath(path);
    }

    return Response.json({
      revalidated: true,
      tag,
      path,
      revalidatedAt: new Date().toISOString(),
    });
  } catch (error) {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }
}
