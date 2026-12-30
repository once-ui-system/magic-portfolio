"use client";

import { Icon, Row, Switch, useTheme } from "@once-ui-system/core";
import { useEffect, useState } from "react";

/** features.themeSwitch: light and dark as a switch with a sliding knob, in place of the icon button. */
export function ThemeSwitch() {
  const { setTheme } = useTheme();
  // Unknown on the server. The switch appears once it is known, so the knob never starts in the wrong place
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.getAttribute("data-theme") === "dark");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  return (
    <Row vertical="center" horizontal="center" gap="8" paddingX="4" minWidth={4}>
      {dark !== null && (
        <>
          {/* The phone menu has no room to spare for it */}
          <Row s={{ hide: true }}>
            <Icon name={dark ? "dark" : "light"} size="xs" onBackground="neutral-weak" />
          </Row>
          <Switch
            checked={dark}
            onCheckedChange={(next: boolean) => setTheme(next ? "dark" : "light")}
            aria-label="Dark mode"
          />
        </>
      )}
    </Row>
  );
}
