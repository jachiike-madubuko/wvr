import { NextResponse } from "next/server";
import {
  createBuilderDirective,
  listBuilderDirectives,
  validateBuilderDirectiveInput,
} from "@/lib/builder/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const directives = await listBuilderDirectives();
    return NextResponse.json({ directives });
  } catch {
    return NextResponse.json({ error: "BUILDER_LOAD_FAILED" }, { status: 500 });
  }
}

export async function POST(req: Request) {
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
    const result = await createBuilderDirective(parsed.data);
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
    return NextResponse.json({ ok: true, directive: result.directive }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "BUILDER_SAVE_FAILED" }, { status: 500 });
  }
}
