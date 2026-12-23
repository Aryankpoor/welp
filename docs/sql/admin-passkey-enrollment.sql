CREATE TABLE IF NOT EXISTS public.passkey (
  id text PRIMARY KEY,
  name text,
  "publicKey" text NOT NULL,
  "userId" text NOT NULL REFERENCES public."user"(id) ON DELETE CASCADE,
  "credentialID" text NOT NULL UNIQUE,
  counter integer NOT NULL,
  "deviceType" text NOT NULL,
  "backedUp" boolean NOT NULL,
  transports text,
  "createdAt" timestamp,
  aaguid text
);

CREATE INDEX IF NOT EXISTS passkey_user_id_idx ON public.passkey ("userId");
