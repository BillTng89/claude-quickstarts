"use client";

import { createContext, type FormEvent, type ReactNode, useContext, useState } from "react";

const DemoAccess = createContext<{ token: string; reject: () => void } | null>(null);

export function DemoAccessGate({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("");
  const [invalid, setInvalid] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("token");
    if (typeof value === "string" && value.trim()) {
      setToken(value.trim());
      setInvalid(false);
    }
  }

  if (token) {
    return (
      <DemoAccess.Provider value={{ token, reject: () => { setInvalid(true); setToken(""); } }}>
        {children}
      </DemoAccess.Provider>
    );
  }

  return (
    <main className="mx-auto w-full max-w-sm p-6">
      <form onSubmit={submit} className="space-y-4">
        <h1 className="text-lg font-semibold">Enter the demo access token</h1>
        <label htmlFor="demo-token" className="block">Access token</label>
        <input id="demo-token" name="token" type="password" required className="w-full rounded border bg-background p-2" />
        {invalid && <p role="alert">That token was rejected. Check the token and try again.</p>}
        <button type="submit" className="rounded bg-primary px-4 py-2 text-primary-foreground">Continue</button>
      </form>
    </main>
  );
}

export function useDemoAccess() {
  const access = useContext(DemoAccess);
  if (!access) throw new Error("Demo access provider is missing");
  return access;
}
