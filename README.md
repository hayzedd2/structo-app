# Structo (web app)

Next.js frontend for Structo: paste a TypeScript interface or a Go struct and
get mock JSON that follows it.

The generator core lives in `lib/structo` as a generated copy of the backend
`v2/src` package. Do not edit it here — change the backend source and run:

```bash
cd ../structo/v2 && npm run sync:frontend
```

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## How it works

The browser posts to `POST /api/send-mock`, which runs the generator in-process
on the Node runtime — there is no external API, CORS, or warm-up call.

```jsonc
{
  "interface": "interface User { id: string; city: string }",
  "count": 3,
  "language": "typescript",   // or "golang"
  "seed": 42,                 // optional; omitted = random
  "arrayLength": { "min": 2, "max": 4 },
  "nullProbability": 0.2,     // chance a `T | null` field is null
  "omitProbability": 0.2      // chance an optional field is omitted
}
```

The response body is the generated JSON array. The resolved seed, language, and
root type come back as `x-structo-seed`, `x-structo-language`, and
`x-structo-root`. The same seed and settings always produce identical output.

## Layout

- `app/components/InterfaceForm.tsx` — source editor, settings, request handling
- `app/components/ResponseBlock.tsx` — output panel, copy, expand
- `app/api/send-mock/route.ts` — in-process generator endpoint
- `hooks/useMockData.ts` — request hook
- `schema/index.ts` — form validation
- `lib/structo` — generated core (see note above)
