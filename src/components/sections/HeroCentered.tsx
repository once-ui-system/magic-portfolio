import { Avatar, Button, Column, Heading, Row, Tag, Text } from "@once-ui-system/core";
import { HeroReveal } from "./HeroReveal";
import { about, home, person } from "@/resources";
import { isRouteEnabled } from "@/utils/routes";

export function HeroCentered() {
  return (
    <Column fillWidth horizontal="center" gap="m">
      <Column maxWidth="s" horizontal="center" align="center">
        {home.featured.display && isRouteEnabled(home.featured.href) && (
          <HeroReveal
            fillWidth
            horizontal="center"
            paddingTop="16"
            paddingBottom="32"
            paddingLeft="12"
          >
            <Tag
              variant="announce"
              background="brand-alpha-weak"
              paddingX="12"
              paddingY="4"
              onBackground="neutral-strong"
              textVariant="label-default-s"
              arrow={false}
              href={home.featured.href}
            >
              <Row paddingY="2">{home.featured.title}</Row>
            </Tag>
          </HeroReveal>
        )}
        <HeroReveal translateY="4" fillWidth horizontal="center" paddingBottom="16">
          <Heading wrap="balance" textVariant="display-strong-l">
            {home.headline}
          </Heading>
        </HeroReveal>
        <HeroReveal translateY="8" delay={200} fillWidth horizontal="center" paddingBottom="32">
          <Text wrap="balance" onBackground="neutral-weak" textVariant="heading-default-xl">
            {home.subline}
          </Text>
        </HeroReveal>
        {isRouteEnabled(about.path) && (
          <HeroReveal paddingTop="12" delay={400} horizontal="center" paddingLeft="12">
            <Button
              data-border="rounded"
              href={about.path}
              variant="secondary"
              size="m"
              weight="default"
              arrowIcon
            >
              <Row gap="8" vertical="center" paddingRight="4">
                {about.avatar.display && (
                  <Avatar
                    marginRight="8"
                    style={{ marginLeft: "-0.75rem" }}
                    src={person.avatar}
                    size="m"
                    aria-hidden
                  />
                )}
                {about.title}
              </Row>
            </Button>
          </HeroReveal>
        )}
      </Column>
    </Column>
  );
}
