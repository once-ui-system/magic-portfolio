import { about, blog, features, gallery, home, now, routes, work } from "@/resources";
import { Button, Column, Heading, Row, Text } from "@once-ui-system/core";

// Where a lost visitor can go (features.notFoundLinks): home and every page that is switched on
function waysOnward() {
  return [home, about, work, blog, gallery, now].filter(
    (page) => routes[page.path as keyof typeof routes],
  );
}

export default function NotFound() {
  const pages = features.notFoundLinks ? waysOnward() : [];

  return (
    <Column as="section" fill center paddingBottom="160">
      <Text marginBottom="s" textVariant="display-strong-xl">
        404
      </Text>
      <Heading marginBottom="l" textVariant="display-default-xs">
        Page Not Found
      </Heading>
      <Text onBackground="neutral-weak">The page you are looking for does not exist.</Text>
      {pages.length > 0 && (
        <Row
          as="nav"
          aria-label="Where to go next"
          gap="12"
          marginTop="32"
          horizontal="center"
          wrap
        >
          {pages.map((page, index) => (
            <Button
              key={page.path}
              data-border="rounded"
              href={page.path}
              variant={index === 0 ? "primary" : "secondary"}
              size="m"
              weight="default"
              arrowIcon={index === 0}
            >
              {page.label}
            </Button>
          ))}
        </Row>
      )}
    </Column>
  );
}
