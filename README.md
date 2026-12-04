# AAP Paw Patrol

Frontendapplikasjon for intern drift av saksbehandlingsapper i AAP

## Bygge og kjøre app lokalt

### Sett opp GitHub token

> ⚠️ **OBS:** Dette steget er nødvendig for å kunne installere avhengigheter fra Navikt Github Package Registry.
> Hvis noe feiler med `unauthorized` eller `403`, sjekk at du har et gyldig token og oppsett`.

Du finner bruksanvisning for oppsett av GitHub token her:
[AAP Sysdoc - Frontend](https://aap-sysdoc.ansatt.nav.no/teknisk/frontend)

### Installere avhengigheter

Prosjektet bruker `pnpm`. Det anbefales å bruke [mise](https://mise.jdx.dev/getting-started.html) for å håndtere dette.

Prosjektet bruker pnpm-versjonen angitt i `package.json`. Sett opp autentisering for
pnpm mot GitHub Package Registry etter veiledningen over, og kjør:

```sh
pnpm install
```

### Prettier og linting

Prosjektet bruker prettier og eslint. Skru gjerne på "Automatic configuration" for disse i din IDE.

For at pre-commit hooks for linting og formatering skal kunne kjøre, må du sette opp Husky med følgende kommando (trengs bare én gang):

```bash
pnpm exec husky
```

### Typesjekking

```bash
pnpm run tsc
```

Kjører `tsc --noEmit` mot hele prosjektet (alle `.ts`/`.tsx`-filer inkludert `mocks/`-katalogen, se
`tsconfig.json`). Kommandoen kjører `pnpm mock:generate` først, slik at de genererte mock-handlerne
i `mocks/generated/` (som `mocks/run.ts` importerer fra, og som ikke er sjekket inn i git) finnes
før typesjekkingen kjøres — også ved første kjøring på en fersk klone.

## Kjøre lokalt

### .env.local-fil

Kopier `.env-template` til `.env.local`.

### Kjøre appen

```sh
pnpm dev
```

Eventuelt med kun mock-data (uten at backendene kjører):

```sh
pnpm dev:mock
```

### Oppdatere openapi.json-filer

Backendenes openapi.json-URL-er er kodet inn i `scripts/update-openapi-specs.mjs`. Kjør
følgende for å hente ferske spesifikasjoner ned til `openapi/`:

```sh
pnpm openapi:update
```

Dette regenererer også TypeScript-typene i `lib/types/generated/` (se under).

### TypeScript-typer generert fra openapi.json-filene

`lib/types/generated/<app>.ts` inneholder TypeScript-typer generert fra spesifikasjonene i
`openapi/` med [openapi-typescript](https://openapi-typescript.dev). Disse filene er
auto-generert og skal ikke redigeres for hånd (de er ekskludert fra eslint/prettier via
`lib/types/generated/**`-ignore).

Bruk dem til å typesjekke svar fra backendene, f.eks.:

```ts
import type { components } from 'lib/types/generated/behandlingsflyt';

type TidligereVurderingDto =
  components['schemas']['no.nav.aap.behandlingsflyt.behandling.tidligerevurderinger.TidligereVurderingDto'];
```

For å regenerere typene manuelt (uten å hente nye spesifikasjoner):

```sh
pnpm openapi:types
```

Kjør `pnpm openapi:update` etter at en backend har endret sitt API, for å sjekke om
håndskrevne typer (f.eks. i `lib/types/`) fortsatt stemmer overens med de genererte.

### Kjøre lokalt med falske (mockede) backend-svar

Appen kaller flere backend-tjenester (behandlingsflyt, oppgave, meldekort, m.fl.) via URL-er
konfigurert i `.env.local`. For å kjøre lokalt uten at disse tjenestene faktisk kjører, kan du
bruke `pnpm dev:mock`, som starter én lokal fake-server på `MOCK_API_BASE_URL` (standard:
`http://localhost:8080`). Serveren svarer med falske, men strukturelt riktige data generert fra
OpenAPI-spesifikasjoner med
[msw-auto-mock](https://github.com/zoubingwu/msw-auto-mock)/[MSW](https://mswjs.io).

```shell
pnpm dev:mock
```

Dette:

- Genererer mock-handlere fra spesifikasjonene i `openapi/` (`pnpm mock:generate`, kjøres
  automatisk av `dev:mock`).
- Starter én HTTP-server for alle mockede backendene på `MOCK_API_BASE_URL` (standard:
  `http://localhost:8080`). Hver backend får sin egen URL-prefiks for å skille like endepunkter.
- Lar `fakedings`-kallet for lokal token (`lib/services/localTokenService.ts`) være uendret/ekte —
  dette er ikke mocket, så du trenger fortsatt normal nettverkstilgang for det.
- `innsending` mockes ikke ennå. Kall til denne backenden går fortsatt reelt og vil feile/henge
  uten at den faktiske tjenesten kjører.
- Krever at porten til `MOCK_API_BASE_URL` er ledig — ikke kjør en annen tjeneste der samtidig.

For å legge til en ny backend, legg til én oppføring i `OPENAPI_SPECS` i `openapi.config.mjs`
med appnavn, OpenAPI-URL og riktig `*_API_BASE_URL` i `envVar`. Kjør deretter `pnpm openapi:update`.
Da lastes spesifikasjonen ned til `openapi/` og TypeScript-typene regenereres.
Den samme oppføringen brukes til å mocke backenden lokalt.

#### Justere hvor "ekte"/omfattende de genererte dataene ser ut

`msw-auto-mock` bruker OpenAPI-skjemaene til å generere faker-data. Du kan justere dette slik:

- **Kortere/lengre lister:** Sett `MOCK_MAX_ARRAY_LENGTH` i `.env.local`.
- **Faste verdier:** Legg `example` eller `examples` på felt i `openapi/<navn>.json`.
- **Færre endepunkter:** Bruk `--includes` eller `--excludes` i `scripts/generate-mocks.mjs`.
- **Faste svar mellom kall:** Standard er `--static`. Sett `MOCK_STATIC=false` for nye data per kall.

Kjør `pnpm mock:generate` (eller `pnpm dev:mock`) etter endringer.

---

## Kode generert av GitHub Copilot

Dette repoet bruker GitHub Copilot til å generere kode.

# Henvendelser

---

Spørsmål knyttet til koden eller prosjektet kan stilles som issues her på GitHub

# For NAV-ansatte

---

Interne henvendelser kan sendes via Slack i kanalen #ytelse-aap-værsågod.
