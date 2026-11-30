"use client";

import { useState } from "react";

// Mirrors the API rule for new passwords: 15 to 128 characters, only letters, numbers, spaces, - and _.
const MIN = 15;
const MAX = 128;
const ALLOWED = /^[A-Za-z0-9 _-]*$/;

export default function PasswordInput({ id, name, className }: { id: string; name: string; className: string }) {
  const [value, setValue] = useState("");
  const longEnough = value.length >= MIN;
  const invalidChars = [...new Set(value.split("").filter((char) => !ALLOWED.test(char)))];
  const symbolsOk = invalidChars.length === 0;

  const rule = (ok: boolean, touched: boolean) =>
    !touched ? "text-[#8e9892]" : ok ? "text-[#2ee07a]" : "text-[#ff8f8f]";

  return (
    <>
      <input
        id={id}
        name={name}
        type="password"
        autoComplete="new-password"
        required
        minLength={MIN}
        maxLength={MAX}
        pattern="[A-Za-z0-9 _\-]+"
        title="Al menos 15 caracteres. Solo letras sin tilde, números, espacios, - y _."
        placeholder="Crear contraseña"
        aria-describedby={`${id}-rules`}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={className}
      />
      <ul id={`${id}-rules`} aria-live="polite" className="flex flex-col gap-1 text-[12px] leading-4 font-normal">
        <li className={rule(longEnough, value.length > 0)}>
          {longEnough ? "✓" : "•"} Mínimo {MIN} caracteres ({value.length}/{MIN})
        </li>
        <li className={rule(symbolsOk, value.length > 0)}>
          {symbolsOk ? "✓" : "•"} Solo letras sin tilde, números, espacios, - y _
          {symbolsOk ? "" : ` (quita: ${invalidChars.join(" ")})`}
        </li>
      </ul>
    </>
  );
}
