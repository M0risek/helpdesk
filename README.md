# HelpDesk

Projekt aplikacji webowej do obsługi zgłoszeń w serwisie komputerowym.

## Cel projektu
Umożliwienie klientom zgłaszania problemów oraz pracownikom
zarządzania zgłoszeniami i aktualizowania ich statusu.

## Funkcje
- Rejestracja i logowanie użytkowników.
- Dodawanie, przeglądanie, edycja i usuwanie zgłoszeń.
- Przypisywanie zgłoszeń pracownikom.
- Zmiana statusu i filtrowanie zgłoszeń.

## Technologie
React, Vite, Bootstrap, Node.js, Express i Oracle Database. Do pracy z bazą używamy Oracle SQL Developer.

## Status
Utworzono i sprawdzono schemat Oracle `HELPDESK`: trzy tabele, cztery początkowe kategorie, aktywne ograniczenia i poprawne indeksy.

Backend Express obsługuje połączenie z Oracle, odczyt kategorii, rejestrację, logowanie, wylogowanie i uprawnienia klienta oraz pracownika. Sesje są przechowywane w dodatkowej tabeli `AUTH_SESSIONS`.

Frontend React zawiera formularze rejestracji i logowania, pulpity klienta i pracownika, wyszukiwanie kategorii wsparcia oraz widok konta. W APP-04 dodano tworzenie, listę, szczegóły, edycję i usuwanie własnych nowych zgłoszeń, a dla pracownika przypisanie i statusy. Lista ma filtry i paginację. Dane pochodzą z API i Oracle; sesja jest odtwarzana po odświeżeniu strony.

Klient może zmieniać zgłoszenie do rozpoczęcia obsługi. Pracownik prowadzi je kolejno przez statusy „Nowe”, „W trakcie” i „Zamknięte”. Zapis sprawdza aktualną wersję zgłoszenia.

W DOC-01 dodano SRS, przypadki użycia, UML, architekturę, ERD, makiety, plan zespołu umownego ze studentem jako liderem i harmonogram 9 zjazdów. DOC-02 dodaje instrukcję użytkownika z FAQ, OpenAPI i kolekcję Postmana; scenariusz 24 żądań i 42 asercji przeszedł z rzeczywistym Oracle. Dokumenty są przygotowane do przeglądu. Główny scenariusz przeszedł w Chrome, Edge i Firefox. Lokalny pomiar odczytów spełnił NFR-07. Przygotowano start z jednego adresu, kontrolę wdrożenia i konfigurację CI.

W DEP-02 sprawdzono [zdalny pokaz przez ngrok](docs/deployment.md#zdalny-pokaz-przez-ngrok-dep-02). Przez chroniony adres HTTPS potwierdzono logowanie obu ról i pełny cykl zgłoszenia w Oracle. Do odbioru pozostaje pełny przegląd wizualny i powtórzenie pokazu w przeglądarce na drugim urządzeniu.

## Uruchomienie na komputerze projektu

Otwórz folder `helpdesk` w VS Code i wybierz **Terminal → New Terminal**. Zależności i konfiguracja Oracle są już przygotowane. W terminalu folderu `helpdesk` wpisz:

```powershell
npm.cmd run dev
```

Polecenie uruchamia API i interfejs razem. Otwórz **http://127.0.0.1:5173/**. Terminal pozostaje otwarty; zakończenie pracy: **Ctrl+C**. Nie uruchamiaj równocześnie drugiego backendu na porcie 3000 ani drugiego Vite na 5173.

Na stronie kliknij **Utwórz konto**, zarejestruj klienta, a następnie się zaloguj. Hasło użytkownika aplikacji jest osobne od hasła Oracle. Konto pracownika utworzysz w drugim terminalu przez:

```powershell
npm.cmd --prefix backend run staff:create
```

Po sklonowaniu repozytorium na nowym komputerze odtwórz zależności:

```powershell
npm.cmd ci
npm.cmd --prefix backend ci
npm.cmd --prefix frontend ci
```

Następnie przygotuj lokalny schemat Oracle i `backend/.env` według instrukcji backendu. `frontend/.env` jest opcjonalny, np. gdy API pracuje na innym porcie. Repozytorium nie zawiera prywatnego hasła Oracle ani klucza sesji.

## Sprawdzenie aplikacji

```powershell
npm.cmd --prefix backend test
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run test:integration
npm.cmd run build
```

Frontend: 22 testy komponentów i komunikacji API. Backend: 30 testów uwierzytelniania, reguł, API i serwowania frontendu. Test integracyjny uruchamia własne serwery na wolnych portach i sprawdza przepływ frontend → backend → Oracle, w tym CRUD, uprawnienia, filtry i równoczesny zapis; tworzy i usuwa wyłącznie własne zgłoszenia, konta oraz sesje testowe.

Testy komponentów korzystają z DOM w jsdom. Test integracyjny działa przez HTTP. Wygląd na komputerze i telefonie wymaga jeszcze ręcznej kontroli w przeglądarce, zgodnie z protokołem odbioru.

Ponowna kontrola 22.10.2026: testy, obie integracje Oracle i build przeszły; audyt npm nie zgłosił podatności. Poprawiono limity formularza dla znaków Unicode. Szczegóły i dalsze zadania: [raport QA-01](docs/review-2026-10-22.md).

## Uruchomienie i dokumentacja

- [Instrukcja klienta i pracownika z FAQ](docs/user-guide.md)
- [API: OpenAPI, kolekcja Postmana i instrukcja importu](docs/api/README.md)
- [Indeks pełnej dokumentacji i stan etapów](docs/README.md)
- [SRS — wymagania projektu](docs/requirements.md)
- [Plan zespołu i harmonogram zjazdów](docs/project-plan.md)
- [UML i scenariusze użytkowników](docs/use-cases.md)
- [Architektura i ERD](docs/architecture.md)
- [Makiety interfejsu](docs/wireframes.md)
- [Macierz testów i odbiór ręczny](docs/acceptance.md)
- [Pomiar wydajności na Oracle](docs/performance.md)
- [Próba wdrożenia, hosting i utrzymanie](docs/deployment.md)
- [Aktualizacja obecnych kart Trello i commit DOC-01](docs/trello.md)
- [Baza danych i skrypty SQL](database/README.md)
- [Backend: konfiguracja, uruchomienie i API](backend/README.md)
- [Logowanie: wymagania, API, role i testy](docs/authentication.md)
- [Frontend: konfiguracja i testy](frontend/README.md)
- [Interfejs: widoki, zachowanie i sprawdzenie ręczne](docs/interface.md)
- [Zgłoszenia: wymagania, API, transakcje, testy i aktualizacja Trello](docs/tickets.md)
