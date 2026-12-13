# ASTRA

Początkowy szkielet osobistego asystenta AI. Projekt udostępnia API na Cloudflare Workers: klasyfikacja wiadomości przez Workers AI oraz odpowiedź generowana przez OpenAI.

## Wymagania

- Node.js 20 lub nowszy
- konto Cloudflare z dostępem do Workers AI
- klucz OpenAI API

## Uruchomienie lokalne

```sh
npm install
cp .dev.vars.example .dev.vars
```

W pliku `.dev.vars` ustaw `OPENAI_API_KEY`. Nie dodawaj tego pliku ani prawdziwych kluczy do repozytorium. Następnie uruchom:

```sh
npm run dev
```

Worker udostępnia `GET /health` oraz `POST /api/chat`. Przykładowe żądanie:

```sh
curl -X POST http://localhost:8787/api/chat \
  -H 'content-type: application/json' \
  -d '{"messages":[{"role":"user","content":"Cześć, ASTRA!"}]}'
```

Odpowiedź zawiera `reply` oraz `category` wyznaczoną przez Workers AI.

## Sekrety i wdrożenie

Lokalnie przechowuj klucz wyłącznie w ignorowanym przez Git pliku `.dev.vars`. W Cloudflare dodaj sekret poleceniem:

```sh
npx wrangler secret put OPENAI_API_KEY
```

Następnie wdrażaj przez `npm run deploy`. Model OpenAI i model Workers AI są ustawione w `wrangler.toml` i mogą być nadpisane zmiennymi środowiskowymi. Endpoint nie ma jeszcze uwierzytelniania użytkowników ani limitowania ruchu — przed publicznym udostępnieniem należy je dodać.

## Rozwój

- `src/routes` — endpointy HTTP
- `src/services` — integracje z dostawcami modeli
- `src/schemas` — walidacja danych wejściowych
- `src/utils` — wspólna obsługa błędów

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
