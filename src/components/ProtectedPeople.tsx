"use client";

import { type FormEvent, useState } from "react";
import Image from "next/image";
import styles from "./ProtectedPeople.module.css";

type Person = { name: string; avatar: string; description?: string };

/** A list of people that is only fetched after the visitor enters the password. */
export default function ProtectedPeople({ endpoint }: { endpoint: string }) {
  const [password, setPassword] = useState("");
  const [people, setPeople] = useState<Person[] | null>(null);
  const [error, setError] = useState("");

  const unlock = async (event: FormEvent) => {
    event.preventDefault();
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      setError(
        response.status === 401 ? "Incorrect password." : "This section is unavailable right now.",
      );
      return;
    }
    setError("");
    setPeople((await response.json()).people ?? []);
  };

  if (!people) {
    return (
      <form className={styles.form} onSubmit={unlock}>
        <label htmlFor="people-password">Enter the password to view this section.</label>
        <div className={styles.row}>
          <input
            id="people-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="submit" className="button">
            Unlock
          </button>
        </div>
        <p role="alert" className={styles.error}>
          {error}
        </p>
      </form>
    );
  }

  if (!people.length) return <p className="muted">Nobody is listed here yet.</p>;

  return (
    <ul className={styles.list}>
      {people.map((person) => (
        <li key={person.name}>
          <Image src={person.avatar} alt={person.name} width={96} height={96} />
          <div>
            <h3>{person.name}</h3>
            {person.description && <p className="muted small">{person.description}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
