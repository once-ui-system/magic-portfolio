import { features, shelf } from "@/resources";
import { Card, Column, Grid, Media, Text } from "@once-ui-system/core";

/**
 * Things picked by hand (`shelf` in content.tsx), shown at the end of a post. An item with `posts`
 * shows under those posts only; one without shows under every post. Switch: features.productShelf.
 */
export function ProductShelf({ slug }: { slug: string }) {
  if (!features.productShelf) return null;
  const items = shelf.items.filter((item) => !item.posts || item.posts.includes(slug));
  if (items.length === 0) return null;

  return (
    <Column as="aside" aria-label={shelf.title} fillWidth maxWidth="s" gap="16" marginTop="24">
      <Text as="h2" textVariant="heading-strong-l" align="center">
        {shelf.title}
      </Text>
      <Grid fillWidth columns="3" s={{ columns: 1 }} gap="12">
        {items.map((item) => (
          <Card
            key={item.name}
            href={item.href}
            direction="column"
            fillWidth
            padding="8"
            gap="12"
            radius="l"
            background="transparent"
          >
            {item.image && (
              <Media src={item.image} alt="" aspectRatio="4 / 3" radius="m" sizes="256px" />
            )}
            <Column fillWidth paddingX="8" paddingBottom="8" gap="4">
              <Text textVariant="heading-strong-s" onBackground="neutral-strong">
                {item.name}
              </Text>
              {item.line && (
                <Text textVariant="body-default-s" onBackground="neutral-weak">
                  {item.line}
                </Text>
              )}
              {item.price && (
                <Text textVariant="label-default-s" onBackground="neutral-strong">
                  {item.price}
                </Text>
              )}
            </Column>
          </Card>
        ))}
      </Grid>
    </Column>
  );
}
