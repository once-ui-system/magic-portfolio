import "@once-ui-system/core/css/styles.css";
import "@once-ui-system/core/css/tokens.css";
import "@/resources/custom.css";

import classNames from "classnames";
import type { Viewport } from "next";

import { BackToTop, Footer, Header, Providers, RouteGuard } from "@/components";
import { ServerRendered } from "@/components/ServerRendered";
import { ThemeColor } from "@/components/ThemeColor";
import { AestheticBackground } from "@/components/aesthetic/AestheticBackground";
import { AestheticStyles } from "@/components/aesthetic/AestheticStyles";
import { AestheticSwitcher } from "@/components/aesthetic/AestheticSwitcher";
import { NavigationProgress } from "@/components/motion";
import { OfflineReading } from "@/components/OfflineReading";
import { SiteSchema } from "@/components/seo";
import {
  aesthetic,
  aesthetics,
  baseURL,
  dataStyle,
  display,
  features,
  fontFamilies,
  home,
  person,
  style,
  styleOverrides,
} from "@/resources";
import { revalidateWhileScheduled } from "@/utils/scheduled";
import { buildSearchIndex } from "@/utils/searchIndex";
import { Column, Flex, Meta, ThemeInit } from "@once-ui-system/core";

// Theme attributes of every aesthetic (with styleOverrides applied), so the
// init script can restore a visitor's pick before the first paint.
function aestheticAttributes() {
  const { theme: _theme, ...overrides } = styleOverrides;
  return Object.fromEntries(
    Object.entries(aesthetics).map(([name, preset]) => {
      const merged = { ...preset.style, ...overrides };
      return [
        name,
        {
          brand: merged.brand,
          accent: merged.accent,
          neutral: merged.neutral,
          solid: merged.solid,
          "solid-style": merged.solidStyle,
          border: merged.border,
          surface: merged.surface,
          transition: merged.transition,
          scaling: merged.scaling,
        },
      ];
    }),
  );
}

// Runs right after Once UI's ThemeInit, which paints the configured theme and style first.
function themeInitExtras() {
  const parts: string[] = [];

  // Once UI's ThemeProvider follows the device when no theme is saved, which would undo a light
  // or dark default on hydration. Saving the default as the visitor's choice keeps it, and the
  // theme switcher still changes it.
  if (style.theme !== "system") {
    parts.push(`if (!localStorage.getItem('data-theme')) {
      localStorage.setItem('data-theme', ${JSON.stringify(style.theme)});
    }`);
  }

  // With the aesthetic switcher on, restore the visitor's last pick.
  if (display.aestheticSwitcher) {
    parts.push(`const saved = localStorage.getItem('data-aesthetic');
    const styles = ${JSON.stringify(aestheticAttributes())};
    if (saved && styles[saved]) {
      root.setAttribute('data-aesthetic', saved);
      Object.entries(styles[saved]).forEach(([key, value]) => {
        root.setAttribute('data-' + key, value);
      });
    }`);
  }

  if (!parts.length) return null;
  return `(function() {
  try {
    const root = document.documentElement;
    ${parts.join("\n    ")}
  } catch (e) {}
})();`;
}

export async function generateMetadata() {
  return {
    ...Meta.generate({
      title: home.title,
      description: home.description,
      baseURL: baseURL,
      path: home.path,
      image: home.image,
    }),
    // Makes the site installable (features.installable)
    ...((features.installable ?? true)
      ? { manifest: "/manifest.webmanifest", icons: { apple: "/icons/192" } }
      : {}),
    // Optional: verify the site in Google Search Console (see .env.example)
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
      : {}),
  };
}

// viewport-fit=cover lets the bottom menu sit above the home indicator
// (see Header.module.scss) instead of the browser letterboxing the page.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initScript = themeInitExtras();
  await revalidateWhileScheduled();

  return (
    <Flex
      suppressHydrationWarning
      as="html"
      lang={person.locale ?? "en"}
      dir={/^(ar|he|fa|ur)\b/i.test(person.locale ?? "") ? "rtl" : "ltr"}
      data-aesthetic={aesthetic}
      fillWidth
      className={classNames(Object.values(fontFamilies).map((font) => font.variable))}
    >
      <head>
        <AestheticStyles />
        <SiteSchema />
        {/* Their server copy runs before the first paint; see ServerRendered */}
        <ServerRendered>
          <ThemeInit config={style} dataStyle={dataStyle} />
          {initScript && (
            <script
              id="theme-init-extras"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: runs before the first paint; the payload is our own config
              dangerouslySetInnerHTML={{ __html: initScript }}
            />
          )}
        </ServerRendered>
      </head>
      <Providers locale={person.locale ?? "en"}>
        <Column
          as="body"
          background="page"
          fillWidth
          style={{ minHeight: "100vh" }}
          margin="0"
          padding="0"
          horizontal="center"
        >
          <AestheticBackground />
          {(features.themeColor ?? true) && <ThemeColor />}
          {(features.navigationProgress ?? true) && <NavigationProgress />}
          <Flex fillWidth minHeight="16" s={{ hide: true }} />
          {display.aestheticSwitcher && <AestheticSwitcher />}
          <Header searchEntries={(features.search ?? true) ? buildSearchIndex() : undefined} />
          <Flex as="main" zIndex={0} fillWidth padding="l" horizontal="center" flex={1}>
            <Flex horizontal="center" fillWidth minHeight="0">
              <RouteGuard>{children}</RouteGuard>
            </Flex>
          </Flex>
          <Footer />
          {(features.backToTop ?? true) && <BackToTop />}
          {/* Also mounted when the feature is off, to clean up after it */}
          <OfflineReading />
        </Column>
      </Providers>
    </Flex>
  );
}
