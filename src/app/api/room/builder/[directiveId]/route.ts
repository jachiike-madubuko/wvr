import { NextResponse } from "next/server";
import {
  deleteBuilderDirective,
  updateBuilderDirective,
  validateBuilderDirectiveInput,
} from "@/lib/builder/data";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ directiveId: string }> },
) {
  const { directiveId } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = validateBuilderDirectiveInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: "INVALID_INPUT", message: parsed.error }, { status: 400 });
  }

  try {
    const result = await updateBuilderDirective(directiveId, parsed.data);
    if (!result.ok) {
      return NextResponse.json(
        {
          error: result.error,
          message: result.message,
          ruleId: result.ruleId,
          excerpt: result.excerpt,
          maxActive: result.maxActive,
        },
        { status: result.status },
      );
    }
    return NextResponse.json({ ok: true, directive: result.directive });
  } catch {
    return NextResponse.json({ error: "BUILDER_UPDATE_FAILED" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ directiveId: string }> },
) {
  const { directiveId } = await context.params;
  try {
    const deleted = await deleteBuilderDirective(directiveId);
    if (!deleted) {
      return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "BUILDER_DELETE_FAILED" }, { status: 500 });
  }
}
