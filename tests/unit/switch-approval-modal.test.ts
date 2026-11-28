import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ForceSwitchModal,
  SwitchApprovalModal,
} from "@/components/room/SwitchApprovalModal";

describe("SwitchApprovalModal", () => {
  it("renders accessible side-by-side Current vs Requested modal with delay note and no reason/switch-now controls", () => {
    const html = renderToStaticMarkup(
      createElement(SwitchApprovalModal, {
        open: true,
        studentFirstName: "Cosmo",
        currentLabel: "Space",
        requestedLabel: "Animals",
        busy: false,
        onApprove: () => {},
        onDeny: () => {},
        onClose: () => {},
      }),
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain("Switch request from Cosmo");
    expect(html).toContain("Current");
    expect(html).toContain("Space");
    expect(html).toContain("Requested");
    expect(html).toContain("Animals");
    expect(html).toContain(
      "If you approve, Cosmo stays on Space for now. The change does not apply immediately.",
    );
    expect(html).toContain("Close");
    expect(html).toContain("Deny");
    expect(html).toContain("Approve");

    expect(html).not.toContain("<input");
    expect(html).not.toContain("<textarea");
    expect(html.toLowerCase()).not.toContain("switch now");
    expect(html.toLowerCase()).not.toContain("force switch");
  });

  it("renders nothing when closed", () => {
    const html = renderToStaticMarkup(
      createElement(SwitchApprovalModal, {
        open: false,
        studentFirstName: "Cosmo",
        currentLabel: "Space",
        requestedLabel: "Animals",
        busy: false,
        onApprove: () => {},
        onDeny: () => {},
        onClose: () => {},
      }),
    );
    expect(html).toBe("");
  });
});

describe("ForceSwitchModal", () => {
  it("renders accessible force confirm dialog with no destination picker, no reason input, and no switch-now", () => {
    const html = renderToStaticMarkup(
      createElement(ForceSwitchModal, {
        open: true,
        studentFirstName: "Cosmo",
        currentLabel: "Space",
        busy: false,
        onConfirm: () => {},
        onCancel: () => {},
      }),
    );

    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain("Force switch for Cosmo");
    expect(html).toContain("Space");
    expect(html).toContain("picks their next interest at the boundary");
    expect(html).toContain("Confirm force switch");
    expect(html).toContain("Cancel");
    expect(html).not.toContain("<input");
    expect(html).not.toContain("<textarea");
    expect(html).not.toContain("<select");
    expect(html.toLowerCase()).not.toContain("switch now");
  });
});
