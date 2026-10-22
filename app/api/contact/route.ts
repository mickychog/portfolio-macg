import { z } from "zod";
import { isRateLimited } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().min(20).max(4000),
  website: z.string().max(0).optional().default(""),
  turnstileToken: z.string().min(1).max(2048),
});

function getClientIp(request: Request): string {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ??
    "unknown"
  );
}

async function verifyTurnstile(token: string, clientIp: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return false;
  const hostnames = process.env.TURNSTILE_HOSTNAMES ?? "mickychog.is-a.dev";
  const expectedHostnames = new Set(hostnames.split(",").map((item) => item.trim()).filter(Boolean));
  if (expectedHostnames.size === 0) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (clientIp !== "unknown") body.set("remoteip", clientIp);
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success?: boolean; action?: string; hostname?: string };
    return result.success === true && result.action === "contact" && typeof result.hostname === "string" && expectedHostnames.has(result.hostname);
  } catch (error) {
    console.error("Turnstile verification failed:", error);
    return false;
  }
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12_000) return Response.json({ error: "Solicitud demasiado grande." }, { status: 413 });

  const clientIp = getClientIp(request);
  if (await isRateLimited(clientIp)) return Response.json({ error: "Demasiados intentos. Inténtalo en un minuto." }, { status: 429 });

  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Revisa los campos del formulario." }, { status: 400 });
  if (!(await verifyTurnstile(parsed.data.turnstileToken, clientIp))) {
    return Response.json({ error: "No se pudo verificar que seas una persona. Recarga la página e inténtalo nuevamente." }, { status: 403 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.PORTFOLIO_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    return Response.json({ error: "El envío directo se habilitará al conectar el servicio de correo. Abriremos tu aplicación de correo.", fallback: true }, { status: 503 });
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: parsed.data.email,
      subject: `[Portafolio] ${parsed.data.subject}`,
      text: `Nombre: ${parsed.data.name}\nCorreo: ${parsed.data.email}\n\n${parsed.data.message}`,
      html: `<div style="font-family:Arial,sans-serif;color:#0a1623"><h2>Nuevo mensaje desde tu portafolio</h2><p><strong>Nombre:</strong> ${escapeHtml(parsed.data.name)}</p><p><strong>Correo:</strong> ${escapeHtml(parsed.data.email)}</p><p><strong>Asunto:</strong> ${escapeHtml(parsed.data.subject)}</p><hr><p style="white-space:pre-wrap">${escapeHtml(parsed.data.message)}</p></div>`,
    }),
  });
  if (!response.ok) {
    const errorData = await response.text().catch(() => "Unknown error");
    console.error("Resend API error:", response.status, errorData);
    return Response.json({ error: "El servicio de correo no respondió. Inténtalo nuevamente." }, { status: 502 });
  }
  return Response.json({ message: "Mensaje enviado. Gracias por contactarme." });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] ?? character);
}
