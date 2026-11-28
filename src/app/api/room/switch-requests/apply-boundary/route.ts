import { NextResponse } from "next/server";
import { applyScheduledSwitchRequests } from "@/lib/room/data";
import { classifySwitchError } from "@/lib/switch-requests/model";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let studentId: string | undefined;
  try {
    const text = await request.text();
    if (text.trim()) {
      const body = JSON.parse(text) as Record<string, unknown>;
      if (body.studentId !== undefined) {
        if (typeof body.studentId !== "string" || !UUID_RE.test(body.studentId)) {
          return NextResponse.json({ error: "Invalid studentId" }, { status: 400 });
        }
        studentId = body.studentId;
      }
    }
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  try {
    const applied = await applyScheduledSwitchRequests(
      studentId ? { studentId } : undefined,
    );
    return NextResponse.json({ ok: true, applied });
  } catch (err) {
    const mapped = classifySwitchError(err);
    return NextResponse.json(mapped.body, { status: mapped.status });
  }
}
