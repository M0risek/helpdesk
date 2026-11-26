# Wdrożenie i utrzymanie HelpDesk

HelpDesk można uruchomić z jednego procesu Node.js. Express serwuje skompilowaną aplikację React oraz API pod `/api`. Przeglądarka korzysta wtedy z tego samego adresu i ciasteczka sesji.

## Próba na własnym komputerze

Przygotuj lokalną bazę i plik `backend/.env` zgodnie z [instrukcją Oracle](../database/README.md). Do próby po HTTP użyj `NODE_ENV=development` i `TRUST_PROXY=0`. W terminalu w katalogu `helpdesk` uruchom:

```powershell
npm.cmd run build
npm.cmd start
```

Otwórz `http://127.0.0.1:3000/`. Jeśli backend uruchomiony przez Vite zajmuje ten port, zatrzymaj poprzedni proces w jego terminalu lub użyj innego portu. W drugim terminalu uruchom kontrolę, podając faktyczny adres:

```powershell
npm.cmd run check:deployment -- http://127.0.0.1:3000/
```

Kontrola pobiera stronę i plik JavaScript, odpytuje API oraz Oracle i sprawdza, czy baza zwraca kategorie. Pełny scenariusz HTTP klienta i pracownika można powtórzyć poleceniem `npm.cmd --prefix frontend run test:integration:built` po zbudowaniu frontendu. Skrypt sam uruchamia własny serwer i korzysta z lokalnych danych testowych.

W lokalnej próbie 26.11.2026 serwer wystartował ze skompilowanym frontendem. Kontrola strony, JavaScriptu, API i Oracle oraz test integracji obu ról przeszły.

## Próba produkcyjna przez lokalne HTTPS

Uruchom poniższe polecenia w katalogu `helpdesk`. Potrzebujesz lokalnej bazy Oracle i polecenia `openssl` dostępnego w `PATH`.

```powershell
npm.cmd run build
npm.cmd --prefix frontend run test:integration:https
```

Test startuje Express w trybie produkcyjnym za lokalnym proxy HTTPS. Certyfikat ma adres `127.0.0.1` i jest zaufany wyłącznie w procesie testu. Oba serwery słuchają lokalnie i kończą pracę po zakończeniu próby. Skrypt korzysta z istniejącego pliku konfiguracji Oracle, tworzy własne dane i usuwa je po teście. [Zaufanie do certyfikatów w Node.js](https://nodejs.org/api/tls.html#tlssetdefaultcacertificatescerts).

Próba przeszła na lokalnym Oracle. Przez HTTPS pobrano stronę, plik JavaScript, odpowiedzi API i kategorie. Ciasteczka sesji miały `Secure`, `HttpOnly` i `SameSite=Lax`. Test potwierdził rejestrację, logowanie, obsługę i zamknięcie zgłoszenia, uprawnienia obu ról oraz wylogowanie. Wynik próby z publicznym adresem HTTPS zapisano w [protokole DEP-02](acceptance.md#odbiór-zdalny-przez-ngrok-dep-02).

## Zdalny pokaz przez ngrok (DEP-02)

Ngrok udostępnia chroniony adres HTTPS do Express na `127.0.0.1:3001`. Ten sam adres obsługuje frontend i API. Baza Oracle działa lokalnie, a jej port jest dostępny dla aplikacji na komputerze projektu. Adres demonstracyjny działa podczas pracy komputera, Oracle, HelpDesk i agenta ngrok.

1. Przygotuj Oracle i lokalny `backend/.env` zgodnie z [instrukcją bazy](../database/README.md). W PowerShellu w katalogu `helpdesk` zbuduj i uruchom aplikację.

   ```powershell
   npm.cmd run build
   $env:NODE_ENV = 'production'
   $env:HOST = '127.0.0.1'
   $env:PORT = '3001'
   $env:TRUST_PROXY = '1'
   npm.cmd start
   ```

2. W drugim PowerShellu w katalogu `helpdesk` sprawdź frontend, API i Oracle poleceniem `npm.cmd run check:deployment -- http://127.0.0.1:3001/`.
3. Połącz agenta ngrok ze swoim kontem, zapisując authtoken w lokalnej konfiguracji agenta. Utwórz plik `helpdesk-traffic-policy.json` poza repozytorium. W poniższym wzorze zastąp `UNIKALNE_HASLO_DO_POKAZU` własnym długim, losowym hasłem.

   ```json
   {
     "on_http_request": [
       {
         "actions": [
           {
             "type": "basic-auth",
             "config": {
               "credentials": ["pokaz:UNIKALNE_HASLO_DO_POKAZU"],
               "enforce": true
             }
           },
           {
             "type": "remove-headers",
             "config": { "headers": ["authorization", "x-forwarded-proto"] }
           },
           {
             "type": "add-headers",
             "config": { "headers": { "x-forwarded-proto": "${req.url.scheme}" } }
           }
         ]
       }
     ]
   }
   ```

   Bramka sprawdza hasło przed przekazaniem ruchu. Następnie usuwa z żądania dane bramki i przekazuje Express schemat połączenia z adresu żądania. Dzięki temu Express ustawia ciasteczko sesji `Secure` przy ruchu HTTPS.

4. Uruchom tunel, podając nazwę domeny z panelu ngrok. Polecenie zakłada wersję przenośną agenta i plik polityki w `tmp/ngrok` obok folderu repozytorium. Uruchom je z folderu `Projekt`.

   ```powershell
   .\tmp\ngrok\ngrok.exe http http://127.0.0.1:3001 --url https://ADRES-Z-PANELU.ngrok-free.dev --traffic-policy-file .\tmp\ngrok\helpdesk-traffic-policy.json --inspect=false
   ```

5. Otwórz przypisany adres w przeglądarce. W pierwszym oknie wpisz `pokaz` i hasło do pokazu. W aplikacji użyj konta klienta lub pracownika. Na tym samym adresie można sprawdzić `/api/health` i `/api/health/database`. Po pokazie zatrzymaj tunel przez **Ctrl+C** w jego terminalu. Jeśli wystąpi problem z dostępem przez Internet, pokaz na komputerze projektu można przeprowadzić według [instrukcji uruchomienia lokalnego](#próba-na-własnym-komputerze).

Hasło do pokazu, authtoken, hasła do Oracle i kont HelpDesk trzymaj w konfiguracji lokalnej. Osobie odbierającej pokaz przekaż adres i dane dostępowe prywatnie. Obecny proces demonstracyjny uruchamiany jest ręcznie. GitHub Actions wykonuje testy i build po zmianach w repozytorium.

## Pierwszy start na hostingu

1. Przygotuj host z Node.js 24 i dostępem do osobnej instancji lub schematu Oracle używanego przez to środowisko. Przygotuj konto `HELPDESK` i skrypty z [instrukcji bazy](../database/README.md). Zaplanuj dostęp bazy z aplikacji przez prywatną sieć lub dostęp ograniczony do hosta aplikacji.
2. Umieść konkretną wersję repozytorium na hoście. Wykonaj `npm ci`, `npm --prefix backend ci`, `npm --prefix frontend ci`, `npm test` i `npm run build`.
3. Podaj zmienne systemowi uruchamiającemu usługę albo zapisz je w prywatnym `backend/.env`. Wartości odpowiadające temu środowisku to `DB_USER`, `DB_PASSWORD`, `DB_CONNECT_STRING` oraz trwały, losowy `SESSION_SECRET` długości co najmniej 32 znaków. Ustaw `NODE_ENV=production`, `HOST=127.0.0.1`, `PORT=3000` i `TRUST_PROXY=1`, jeśli ruch przechodzi przez dokładnie jeden zaufany serwer proxy na tej samej maszynie. Na systemie Linux możesz użyć procesu nadzorowanego przez systemd, z katalogiem roboczym wydania i poleceniem `npm start`.
4. Skieruj DNS domeny na host. Na tej samej maszynie skonfiguruj np. Caddy z uprawnieniami do portów 80 i 443. Poniższy przykład używa domeny demonstracyjnej. Wstaw adres przypisany do projektu. [Caddy HTTPS](https://caddyserver.com/docs/quick-starts/https).

   ```caddyfile
   helpdesk.example.org {
       reverse_proxy 127.0.0.1:3000
   }
   ```

5. Uruchom usługę i sprawdź `npm run check:deployment -- https://TWOJA-DOMENA/`. Na środowisku testowym przejdź logowanie klienta i pracownika, utworzenie, przyjęcie i zamknięcie zgłoszenia. Zapisz adres, wersję commita, datę i wynik w [protokole odbioru](acceptance.md).

## Aktualizacje i kontrola po wdrożeniu

- [GitHub Actions](../.github/workflows/ci.yml) instalują zależności z plików lock, wykonują testy backendu i frontendu oraz budują aplikację. Ten etap można uruchomić lokalnie za pomocą `npm test` i `npm run build`. Zdalne wdrożenia wykonuj z wersji, która przeszła CI. Automatyczne publikowanie można podłączyć po wyborze hostingu i skonfigurowaniu środowiska.
- Przed aktualizacją zapisz wersję obecnego wydania i przygotuj kopię schematu. Najpierw wdrażaj na środowisko testowe. Po restarcie uruchom kontrolę adresu i scenariusz obu ról. Gdy nowe wydanie zawodzi, wróć do przygotowanego poprzedniego wydania i ponów kontrolę. Przy zmianie schematu decyzję o przywracaniu danych podejmij na podstawie zgodności migracji i kopii, z uwzględnieniem zgłoszeń zapisanych od momentu utworzenia kopii.
- Monitoruj odpowiedzi `/api/health` i `/api/health/database`. Pierwsza potwierdza działanie procesu, druga dostępność Oracle. W razie błędu odnotuj czas, wersję, endpoint, kod HTTP i niejawne dane zastąp identyfikatorem testowym. W przypadku 503 sprawdź dostęp do Oracle i logi usługi. Zapisuj czas odtworzenia i efekt.
- Zaplanuj cykliczny eksport schematu `HELPDESK` przez administratora Oracle oraz przechowywanie kopii poza hostem i repozytorium. Próbę odtworzenia przeprowadź w odseparowanej bazie. Porównaj liczbę użytkowników, kategorii i zgłoszeń, sprawdź działanie API i logowanie na kontach demonstracyjnych. Przy odtwarzaniu po awarii unieważnij wcześniej zapisane sesje przed udostępnieniem aplikacji.

Warunek odbioru obejmuje dostępny adres HTTPS, wynik CI na GitHubie, pozytywną kontrolę obu ról oraz zapisaną próbę odtworzenia.
