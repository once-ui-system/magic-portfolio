import { SavedPages } from "@/components/SavedPages";
import { features } from "@/resources";
import { Column, Heading, Text } from "@once-ui-system/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Shown by public/sw.js in the installed app when a page isn't saved on the device
export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false, follow: false },
};

export default function Offline() {
  if (!features.offlineReading) notFound();

  return (
    <Column as="section" maxWidth="s" paddingY="80" gap="40" horizontal="center" align="center">
      <Column gap="12" horizontal="center">
        <Heading textVariant="display-strong-s">You&apos;re offline</Heading>
        <Text onBackground="neutral-weak" wrap="balance">
          Pages you have opened in the app are saved on this device.
        </Text>
      </Column>
      <SavedPages />
    </Column>
  );
}
