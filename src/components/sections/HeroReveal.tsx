"use client";

import { features } from "@/resources";
import { Flex } from "@once-ui-system/core";
import { RevealFx } from "@once-ui-system/fx";
import { type ComponentProps, useEffect, useState } from "react";

// Kept while the tab's page lives: a reload starts over, moving around the site does not
let played = false;

/**
 * RevealFx for the home heroes. With features.heroEntranceOnce it plays the first time the hero is
 * shown; coming back to the home page shows it at rest.
 */
export function HeroReveal(props: ComponentProps<typeof RevealFx>) {
  const [atRest] = useState(() => Boolean(features.heroEntranceOnce) && played);

  useEffect(() => {
    played = true;
  }, []);

  if (!atRest) return <RevealFx {...props} />;

  const { delay, duration, translateY, revealed, defaultRevealed, ...rest } = props;
  return <Flex fillWidth {...rest} />;
}
