"use client";

import { ask, person } from "@/resources";
import { createFinder } from "@/utils/findPassages";
import type { Passage } from "@/utils/passages";
import {
  Button,
  Card,
  Column,
  IconButton,
  Input,
  Row,
  SmartLink,
  Text,
} from "@once-ui-system/core";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";

type Result = { question: string; passages: Passage[] };

/** The question box of /ask. The passages are fetched on the first question and searched here. */
export function AskPanel() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<Result>();
  const [failed, setFailed] = useState(false);
  const finder = useRef<Promise<ReturnType<typeof createFinder>>>(undefined);
  const latest = useRef("");

  const answer = useCallback(async (question: string) => {
    latest.current = question;
    setValue(question);
    setFailed(false);
    finder.current ??= fetch("/api/ask")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((passages: Passage[]) => createFinder(passages, ask.synonyms, person.firstName));
    try {
      const find = await finder.current;
      if (latest.current === question) setResult({ question, passages: find(question) });
    } catch {
      finder.current = undefined;
      setFailed(true);
    }
  }, []);

  // A shared link (/ask?q=...) asks its question straight away
  useEffect(() => {
    const question = new URLSearchParams(window.location.search).get("q")?.trim();
    if (question) answer(question);
  }, [answer]);

  const go = (question: string) => {
    window.history.replaceState(null, "", `${ask.path}?q=${encodeURIComponent(question)}`);
    answer(question);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (value.trim()) go(value.trim());
  };

  return (
    <Column fillWidth gap="24">
      <form onSubmit={submit} style={{ width: "100%" }}>
        <Row fillWidth gap="8" vertical="center">
          <Input
            id="question"
            placeholder={ask.placeholder ?? "Your question"}
            aria-label={ask.placeholder ?? "Your question"}
            value={value}
            maxLength={200}
            autoComplete="off"
            onChange={(event) => setValue(event.target.value)}
          />
          <IconButton type="submit" icon="arrowRight" variant="primary" size="l" aria-label="Ask" />
        </Row>
      </form>
      {!result && !failed && (
        <Row fillWidth gap="8" wrap>
          {ask.suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              size="s"
              variant="secondary"
              weight="default"
              onClick={() => go(suggestion)}
            >
              {suggestion}
            </Button>
          ))}
        </Row>
      )}
      <Column fillWidth gap="16" aria-live="polite">
        {failed && <Text onBackground="neutral-weak">That didn't go through. Try again.</Text>}
        {result?.passages.length === 0 && (
          <Column gap="8">
            <Text onBackground="neutral-weak">{ask.empty ?? "Nothing here answers that yet."}</Text>
            {person.email && (
              <Text>
                <SmartLink
                  href={`mailto:${person.email}?subject=${encodeURIComponent(result.question)}`}
                >
                  {ask.contact ?? "Ask me directly"}
                </SmartLink>
              </Text>
            )}
          </Column>
        )}
        {result?.passages.map((passage) => (
          <Card
            key={passage.id}
            href={passage.href}
            fillWidth
            direction="column"
            gap="12"
            padding="24"
            radius="l"
            border="neutral-alpha-weak"
            background="transparent"
            transition="micro-medium"
          >
            <Text textVariant="body-default-m">{passage.text}</Text>
            <Text textVariant="label-default-s" onBackground="neutral-weak">
              {[passage.title, passage.heading].filter(Boolean).join(" · ")}
            </Text>
          </Card>
        ))}
      </Column>
    </Column>
  );
}
