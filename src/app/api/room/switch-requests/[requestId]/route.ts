import { NextResponse } from "next/server";
import { decideSwitchRequest } from "@/lib/room/data";
import { validateSwitchDecisionPayload } from "@/lib/switch-requests/model";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ requestId: string }> },
) {
  const { requestId } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = validateSwitchDecisionPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const updated = await decideSwitchRequest({
      requestId,
      decision: parsed.data.decision,
    });
    if (!updated) {
      return NextResponse.json(
        { error: "SWITCH_REQUEST_NOT_PENDING" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, request: updated });
  } catch {
    return NextResponse.json(
      { error: "SWITCH_DECISION_FAILED" },
      { status: 500 },
    );
  }
}
