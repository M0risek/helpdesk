# API HelpDesk — OpenAPI i Postman

DOC-02, 22.10.2026. Kontrakt odpowiada aktualnemu Express po APP-04. Pliki zawierają dane przykładowe i puste miejsca na lokalne hasła.

| Plik | Zastosowanie |
|---|---|
| [openapi.json](openapi.json) | OpenAPI 3.0.3: 15 operacji, formularze, odpowiedzi, filtry, cookie/CSRF, role i błędy |
| [helpdesk.postman_collection.json](helpdesk.postman_collection.json) | Kolekcja Postman v2.1: uporządkowane żądania, testy odpowiedzi i zapamiętywanie tokenu/wersji |
| [verification.md](verification.md) | Zakres i wyniki sprawdzenia specyfikacji oraz kolekcji |

## Najprostszy sposób uruchomienia przykładów

1. Uruchom aplikację `npm.cmd run dev` w folderze `helpdesk`. Backend jest dostępny pod `http://127.0.0.1:3000/api`.
2. W Postmanie wybierz **Import** (w nowszym układzie może być pod „Use resources or import”) i wskaż `helpdesk.postman_collection.json`.
3. Otwórz zmienne kolekcji. `baseUrl` jest już ustawione na lokalne API. Uzupełnij lokalnie `clientEmail`, `clientPassword`, `staffEmail`, `staffPassword`. Pole `fullName` służy przykładowej rejestracji.
4. Używaj jednego adresu hosta: `127.0.0.1`. Cookie sesji jest powiązane z hostem; `localhost` i `127.0.0.1` nie są tym samym wpisem magazynu cookie.
5. Upewnij się, że obsługa cookie nie jest wyłączona w ustawieniach żądania. Postman zachowa cookie z odpowiedzi i prześle je w kolejnych żądaniach.
6. Wysyłaj żądania kolejno według scenariusza poniżej. Kolekcja ma jawne wylogowanie między rolami. Jedna sesja w danym magazynie cookie reprezentuje w danej chwili jedno zalogowane konto.

Hasło klienta/pracownika to hasło aplikacji. Kolekcja nie potrzebuje hasła Oracle. Uzupełnione hasła i tokeny pozostaw lokalnie; eksport do publicznego repozytorium powinien mieć puste wartości tak jak dołączony plik. Jeżeli środowisko Postmana ma zmienne o tych samych nazwach, usuń konflikt lub użyj zgodnych wartości — zmienne środowiska mogą przesłonić kolekcję.

## Kolejność żądań

Kolekcja ma trzy foldery. Dwa zgłoszenia demonstracyjne są rozdzielone: jedno do przyjęcia/zamknięcia, drugie do próby edycji/usunięcia.

### 01 — publiczne API

Wyślij kontrolę serwera, kontrolę Oracle i odczyt kategorii. Odczyt kategorii zapamięta pierwsze rzeczywiste `categoryId`; nie zakłada konkretnej wartości ID.

### 02 — klient

1. Pobierz CSRF. Odpowiedź zapamięta `csrfToken` i ustawi cookie.
2. Jeśli używasz nowego konta, wyślij rejestrację; `clientEmail` musi być nowy. Dla istniejącego klienta pomiń rejestrację.
3. Zaloguj klienta. Skrypt zapamięta nowy token CSRF i `clientId`.
4. Odczytaj profil i listę zgłoszeń.
5. Dodaj zgłoszenie do obsługi. Odpowiedź zapisze `ticketId` i `revision`.
6. Odczytaj je i zmień jego treść, póki jest Nowe. Każdy udany odczyt/zapis tego zgłoszenia odświeży `revision`.
7. Dodaj drugie zgłoszenie do usunięcia. Ma własne `deleteTicketId` i `deleteRevision`, aby nie nadpisać zmiennych pierwszego.
8. Usuń drugie zgłoszenie, a następnie wyloguj klienta.

### 03 — pracownik

Konto pracownika utwórz wcześniej przez `npm.cmd --prefix backend run staff:create`. Publiczna rejestracja nie tworzy STAFF.

1. Pobierz CSRF i zaloguj pracownika; odpowiedź zapisze nowy token i `staffId`.
2. Odczytaj profil, podsumowanie i listę pracowników.
3. Odczytaj kolejkę i szczegóły pierwszego zgłoszenia. Szczegóły odświeżą `revision`.
4. Przyjmij zgłoszenie: PATCH ustawi prowadzącego `staffId` i `IN_PROGRESS`.
5. Zamknij zgłoszenie: kolejny PATCH użyje nowej wersji i ustawi `CLOSED`.
6. Wyloguj pracownika.

Wysłanie przykładu POST/PATCH/DELETE rzeczywiście zmienia lokalne dane. Użyj kont i zgłoszeń demonstracyjnych. Ponowienie całej kolekcji z tym samym e-mailem spowoduje konflikt rejestracji — pomiń tę pozycję lub wybierz nowy adres. Po zamknięciu nie uruchamiaj ponownie przyjęcia tego samego rekordu; utwórz następne zgłoszenie.

## Token, wersja i zmienne

| Zmienna | Skąd pochodzi / zastosowanie |
|---|---|
| `baseUrl` | Lokalnie `http://127.0.0.1:3000/api`; serwer HTTP API, nie adres Oracle |
| `fullName`, `clientEmail`, `clientPassword` | Dane demonstracyjnego klienta podane lokalnie |
| `staffEmail`, `staffPassword` | Dane istniejącego pracownika podane lokalnie |
| `csrfToken` | GET CSRF lub udany login; nagłówek `X-CSRF-Token` przy zapisach |
| `clientId`, `staffId` | Odpowiedź logowania odpowiedniej roli |
| `categoryId` | Rzeczywisty odczyt kategorii |
| `ticketId`, `revision` | Pierwsze zgłoszenie do obsługi i jego aktualna wersja |
| `deleteTicketId`, `deleteRevision` | Drugie, oddzielne zgłoszenie do usunięcia |

Kolekcja nie wpisuje cookie ręcznie w nagłówku. Obsługuje je magazyn cookie Postmana. Po logowaniu serwer zmienia ID sesji i token CSRF; korzystaj z ostatniej odpowiedzi. Po wylogowaniu skrypt czyści zmienną tokenu, a serwer unieważnia sesję.

`revision` kopiujemy jako pełny tekst z API, np. `2026-10-22T08:00:00.123456Z`. Nie przeliczaj go przez JavaScript `Date`, ponieważ utraciłby część dokładności. Każdy PATCH, a także DELETE z treścią JSON, wymaga bieżącej wersji.

## Otwieranie specyfikacji OpenAPI

`openapi.json` można zaimportować do narzędzia obsługującego OpenAPI, np. Swagger Editor, albo do Postmana jako specyfikację/kolekcję. Schemat bezpieczeństwa opisuje cookie `helpdesk.sid` i nagłówek CSRF, bez Bearer/JWT.

Import samego OpenAPI opisuje kontrakt, ale nie dodaje wszystkich skryptów i kolejności z przygotowanej kolekcji Postmana. Do demonstracji przepływu najwygodniejszy jest dołączony plik kolekcji. Otworzenie dokumentu w internetowym edytorze Swaggera nie zapewnia możliwości wysłania żądań do lokalnego API: przeglądarka podlega ograniczeniom CORS i cookie. Lokalny klient Postmana wykonuje żądania bez potrzeby dodawania CORS do aplikacji.

Nie dodajemy osobnej trasy Swagger UI do aplikacji. Specyfikacja jest samodzielnym plikiem dokumentacji w repozytorium.

## Reguły kontraktu i błędy

Klient odczytuje własne zgłoszenia, tworzy je i edytuje/usuwa własne `NEW`. Pracownik odczytuje wszystkie oraz zmienia przypisanie/status. Pracownik nie tworzy, nie usuwa i nie zmienia treści zgłoszenia. PATCH ma dwa różne formularze zależnie od roli. Statusy idą `NEW` → `IN_PROGRESS` → `CLOSED`; po rozpoczęciu wymagany jest prowadzący STAFF. Zamknięcie jest końcowe.

| HTTP | Znaczenie i dalszy krok |
|---|---|
| 400 | Niepoprawne dane/filtry/kolejność statusów; popraw formularz. Nieznane pola są odrzucane. |
| 401 | Brak sesji lub złe dane logowania; pobierz CSRF i zaloguj właściwe konto. |
| 403 | CSRF albo niedostępna czynność roli; sprawdź token, cookie i konto. |
| 404 | Brak/cudze zgłoszenie lub nieistniejąca trasa. |
| 409 | Zajęty e-mail, stara wersja, rozpoczęte/zamknięte zgłoszenie albo trwający zapis. Przy wersji ponownie odczytaj szczegóły. |
| 413 | JSON przekracza limit: 16 KB dla kont, 32 KB dla zgłoszeń. |
| 429 | Wspólny limit logowania i rejestracji: 20 prób/IP/15 minut w jednym procesie. |
| 500/503 | Błąd serwera lub Oracle; bez ujawniania parametrów połączenia. |

Puste filtry można pominąć. Tablice parametrów i nieznane parametry listy są odrzucane. ID są dodatnimi bezpiecznymi liczbami całkowitymi. Czasy są tekstem UTC z sześcioma cyframi części ułamkowej. Szczegóły reguł i transakcji: [tickets.md](../tickets.md), [authentication.md](../authentication.md).

## Źródła formatów i narzędzi

- [OpenAPI 3.0.3](https://spec.openapis.org/oas/v3.0.3.html).
- [Import plików do Postmana](https://learning.postman.com/docs/getting-started/importing-and-exporting/importing-data/).
- [Magazyn cookie Postmana](https://learning.postman.com/docs/use/send-requests/response-data/cookies/).
- [Zmienne w skryptach Postmana](https://learning.postman.com/docs/tests-and-scripts/write-scripts/postman-sandbox-reference/pm-variables/).
