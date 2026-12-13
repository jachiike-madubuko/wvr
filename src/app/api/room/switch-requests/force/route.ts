import { NextResponse } from "next/server";
import { forceStudentSwitch } from "@/lib/room/data";
import {
  classifySwitchError,
  validateForceSwitchPayload,
} from "@/lib/switch-requests/model";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = validateForceSwitchPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const created = await forceStudentSwitch(parsed.data.studentId);
    if (!created) {
      return NextResponse.json({ error: "STUDENT_NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, request: created }, { status: 201 });
  } catch (err) {
    const mapped = classifySwitchError(err);
    return NextResponse.json(mapped.body, { status: mapped.status });
  }
}
