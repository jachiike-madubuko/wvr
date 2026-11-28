import { NextResponse } from "next/server";
import { submitStudentSwitchRequest } from "@/lib/student-path/data";
import {
  classifySwitchError,
  validateSwitchSubmitPayload,
} from "@/lib/switch-requests/model";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = validateSwitchSubmitPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const created = await submitStudentSwitchRequest({
      plainToken: token,
      studentId: parsed.data.studentId,
      toPackId: parsed.data.toPackId,
    });
    if (!created) {
      return NextResponse.json({ error: "PATH_NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, request: created }, { status: 201 });
  } catch (err) {
    const mapped = classifySwitchError(err);
    return NextResponse.json(mapped.body, { status: mapped.status });
  }
}
