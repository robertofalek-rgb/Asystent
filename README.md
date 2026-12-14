# ASTRA

Początkowy szkielet osobistego asystenta AI. Projekt udostępnia API na Cloudflare Workers: klasyfikacja wiadomości przez Workers AI oraz odpowiedź generowana przez OpenAI.

## Wymagania

- Node.js 20 lub nowszy
- konto Cloudflare z dostępem do Workers AI
- klucz OpenAI API
- losowy token dostępu do endpointu API

## Uruchomienie lokalne

```sh
npm install
cp .dev.vars.example .dev.vars
```

W pliku `.dev.vars` ustaw `OPENAI_API_KEY` i `ASTRA_API_TOKEN`. Nie dodawaj tego pliku ani prawdziwych kluczy do repozytorium. Następnie uruchom:

```sh
npm run dev
```

Worker udostępnia `GET /health` oraz `POST /api/chat`. Endpoint czatu wymaga nagłówka `Authorization: Bearer <ASTRA_API_TOKEN>`. Przykładowe żądanie:

```sh
curl -X POST http://localhost:8787/api/chat \
  -H 'content-type: application/json' \
  -H 'authorization: Bearer <ASTRA_API_TOKEN>' \
  -d '{"messages":[{"role":"user","content":"Cześć, ASTRA!"}]}'
```

Odpowiedź zawiera `reply` oraz `category` wyznaczoną przez Workers AI.

## Sekrety i wdrożenie na Cloudflare

Lokalnie przechowuj klucze wyłącznie w ignorowanym przez Git pliku `.dev.vars`. Przed wdrożeniem skonfiguruj sekrety i wdrażaj workera:

```sh
npx wrangler login
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put ASTRA_API_TOKEN
npm test
npm run typecheck
npm run deploy
```

Wrangler poprosi o wartość każdego sekretu. Użyj długiego, losowego tokena dla `ASTRA_API_TOKEN`; nie zapisuj go w `[vars]` w `wrangler.toml`. Konfiguracja `wrangler.toml` zawiera nazwę workera, binding Workers AI, modele i włączoną obserwowalność. Przed publicznym udostępnieniem skonfiguruj także regułę rate limiting w Cloudflare dla `POST /api/chat`. Wspólny bearer token chroni pojedynczą integrację, ale nie zastępuje indywidualnych kont użytkowników.

## Rozwój

- `src/routes` — endpointy HTTP
- `src/services` — integracje z dostawcami modeli
- `src/schemas` — walidacja danych wejściowych
- `src/utils` — uwierzytelnianie i wspólna obsługa błędów

Uruchamianie testów: `npm test`.

## Plan dostępu

Proponowane warianty dla użytkowników Astry:

| Plan | Zakres |
| --- | --- |
| Free | Ograniczony dostęp |
| Standard | Codzienne korzystanie |
| Premium | Rozszerzone możliwości |

## Etap 8. Uruchomienie

Cel: wypuścić Astrę do pierwszych użytkowników.

- [ ] Testy działania
- [ ] Testy bezpieczeństwa
- [ ] Testy pamięci
- [ ] Testy głosu
- [ ] Uruchomienie wersji beta
- [ ] Zbieranie opinii i poprawianie produktu
