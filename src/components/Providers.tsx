"use client";

import {
  type AdapterImageProps,
  AdapterProvider,
  type BorderStyle,
  DataThemeProvider,
  IconProvider,
  LabelsProvider,
  type LocaleLabels,
  type NeutralColor,
  type ScalingSize,
  type Schemes,
  type SolidStyle,
  type SolidType,
  type SurfaceStyle,
  ThemeProvider,
  ToastProvider,
  type TransitionStyle,
} from "@once-ui-system/core";
import type { ChartMode, ChartVariant } from "@once-ui-system/core/data";
import { LayoutProvider, nextAdapters } from "@once-ui-system/core/next";
import { useEffect, useState } from "react";
import { dataStyle, style } from "../resources";
import { iconLibrary } from "../resources/icons";
import { smallImageLoader } from "../utils/smallImageLoader";
import { AestheticProvider } from "./aesthetic/AestheticProvider";

// Core's Next image, with the build-time copies as its source (features.smallImages)
function SmallImage(props: AdapterImageProps) {
  return <nextAdapters.Image {...props} {...{ loader: smallImageLoader }} />;
}

// Anything left out keeps the Next adapters LayoutProvider installed
const imageAdapters = smallImageLoader ? { Image: SmallImage } : {};

/** Core's own words (aria labels, pickers, pagination) in the site's language.
 *  Each pack loads on its own, so a site carries only the one it uses;
 *  English is core's default and needs none. */
const labelPacks: Record<string, () => Promise<LocaleLabels>> = {
  hu: () => import("@once-ui-system/core/locales/hu").then((m) => m.hu),
  de: () => import("@once-ui-system/core/locales/de").then((m) => m.de),
  fr: () => import("@once-ui-system/core/locales/fr").then((m) => m.fr),
  es: () => import("@once-ui-system/core/locales/es").then((m) => m.es),
  ar: () => import("@once-ui-system/core/locales/ar").then((m) => m.ar),
};

function SiteLabels({ locale, children }: { locale: string; children: React.ReactNode }) {
  const [labels, setLabels] = useState<LocaleLabels>({});
  useEffect(() => {
    const load = labelPacks[locale.split("-")[0].toLowerCase()];
    let live = true;
    if (load) void load().then((pack) => live && setLabels(pack));
    else setLabels({});
    return () => {
      live = false;
    };
  }, [locale]);
  return <LabelsProvider labels={labels}>{children}</LabelsProvider>;
}

export function Providers({
  children,
  locale = "en",
}: {
  children: React.ReactNode;
  /** person.locale: picks core's label pack. */
  locale?: string;
}) {
  return (
    <LayoutProvider>
      <AdapterProvider adapters={imageAdapters}>
        <ThemeProvider
          brand={style.brand as Schemes}
          accent={style.accent as Schemes}
          neutral={style.neutral as NeutralColor}
          solid={style.solid as SolidType}
          solidStyle={style.solidStyle as SolidStyle}
          border={style.border as BorderStyle}
          surface={style.surface as SurfaceStyle}
          transition={style.transition as TransitionStyle}
          scaling={style.scaling as ScalingSize}
        >
          <DataThemeProvider
            variant={dataStyle.variant as ChartVariant}
            mode={dataStyle.mode as ChartMode}
            height={`${dataStyle.height}rem`}
            axis={{
              stroke: dataStyle.axis.stroke,
            }}
            tick={{
              fill: dataStyle.tick.fill,
              fontSize: dataStyle.tick.fontSize,
              line: dataStyle.tick.line,
            }}
          >
            <AestheticProvider>
              <ToastProvider>
                <IconProvider icons={iconLibrary}>
                  <SiteLabels locale={locale}>{children}</SiteLabels>
                </IconProvider>
              </ToastProvider>
            </AestheticProvider>
          </DataThemeProvider>
        </ThemeProvider>
      </AdapterProvider>
    </LayoutProvider>
  );
}
