import { Trans } from "react-i18next";
import { t, useTranslation } from "@/i18n";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ShortcutEntry {
  keys: string[];
  label: string;
  /** Render keys as a simultaneous chord (joined with "+") rather than a
   *  "then" sequence. */
  combo?: boolean;
}

interface ShortcutSection {
  title: string;
  shortcuts: ShortcutEntry[];
}

const sections: ShortcutSection[] = [
  {
    get title() { return t("keyboardShortcuts.inbox"); },
    shortcuts: [
      { keys: ["j"], get label() { return t("keyboardShortcuts.moveDown"); } },
      { keys: ["↓"], get label() { return t("keyboardShortcuts.moveDown"); } },
      { keys: ["k"], get label() { return t("keyboardShortcuts.moveUp"); } },
      { keys: ["↑"], get label() { return t("keyboardShortcuts.moveUp"); } },
      { keys: ["←"], get label() { return t("keyboardShortcuts.collapseSelectedGroup"); } },
      { keys: ["→"], get label() { return t("keyboardShortcuts.expandSelectedGroup"); } },
      { keys: ["Enter"], get label() { return t("keyboardShortcuts.openSelectedItem"); } },
      { keys: ["a"], get label() { return t("keyboardShortcuts.archiveItem"); } },
      { keys: ["y"], get label() { return t("keyboardShortcuts.archiveItem"); } },
      { keys: ["r"], get label() { return t("keyboardShortcuts.markAsRead"); } },
      { keys: ["U"], get label() { return t("keyboardShortcuts.markAsUnread"); } },
    ],
  },
  {
    get title() { return t("keyboardShortcuts.taskDetail"); },
    shortcuts: [
      { keys: ["y"], get label() { return t("keyboardShortcuts.quickArchiveBackToInbox"); } },
      { keys: ["g", "i"], get label() { return t("keyboardShortcuts.goToInbox"); } },
      { keys: ["g", "c"], get label() { return t("keyboardShortcuts.focusCommentComposer"); } },
    ],
  },
  {
    get title() { return t("keyboardShortcuts.decisions"); },
    shortcuts: [
      { keys: ["j"], get label() { return t("keyboardShortcuts.moveDown"); } },
      { keys: ["↓"], get label() { return t("keyboardShortcuts.moveDown"); } },
      { keys: ["k"], get label() { return t("keyboardShortcuts.moveUp"); } },
      { keys: ["↑"], get label() { return t("keyboardShortcuts.moveUp"); } },
      { keys: ["Enter"], get label() { return t("keyboardShortcuts.openOrCloseSelectedDecision"); } },
      { keys: ["x"], get label() { return t("keyboardShortcuts.dismissSelectedDecision"); } },
    ],
  },
  {
    get title() { return t("keyboardShortcuts.global"); },
    shortcuts: [
      { keys: ["/"], get label() { return t("keyboardShortcuts.searchCurrentPageOrQuickSearch"); } },
      { keys: ["c"], get label() { return t("keyboardShortcuts.newTask"); } },
      { keys: ["["], get label() { return t("keyboardShortcuts.toggleSidebar"); } },
      { keys: ["]"], get label() { return t("keyboardShortcuts.togglePanel"); } },
      { keys: ["?"], get label() { return t("keyboardShortcuts.showKeyboardShortcuts"); } },
    ],
  },
];

function KeyCap({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-xs font-medium text-foreground shadow-(--shadow-extract-10)">
      {children}
    </kbd>
  );
}

export function KeyboardShortcutsCheatsheetContent() {
  const { t } = useTranslation();
  return (
    <>
      <div className="divide-y divide-border border-t border-border">
        {sections.map((section) => (
          <div key={section.title} className="px-5 py-3">
            <h3 className="mb-2 text-(length:--text-micro) font-semibold uppercase tracking-wider text-muted-foreground">
              {section.title}
            </h3>
            <div className="space-y-1.5">
              {section.shortcuts.map((shortcut) => (
                <div
                  key={shortcut.label + shortcut.keys.join()}
                  className="flex items-center justify-between gap-4"
                >
                  <span className="text-sm text-foreground/90">{shortcut.label}</span>
                  <div className="flex items-center gap-1">
                    {shortcut.keys.map((key, i) => (
                      <span key={key} className="flex items-center gap-1">
                        {i > 0 && (
                          <span className="text-xs text-muted-foreground">
                            {shortcut.combo ? "+" : t("keyboardShortcuts.then")}
                          </span>
                        )}
                        <KeyCap>{key}</KeyCap>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-border px-5 py-3">
        <p className="text-xs text-muted-foreground"><Trans i18nKey="keyboardShortcuts.closeHint" components={[<KeyCap>Esc</KeyCap>]} /></p>
      </div>
    </>
  );
}

export function KeyboardShortcutsCheatsheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md gap-0 p-0 overflow-hidden" showCloseButton={false}>
        <DialogHeader className="px-5 pt-5 pb-3">
          <DialogTitle className="text-base">{t("keyboardShortcuts.keyboardShortcuts")}</DialogTitle>
        </DialogHeader>
        <KeyboardShortcutsCheatsheetContent />
      </DialogContent>
    </Dialog>
  );
}
