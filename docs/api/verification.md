# DOC-02 — wynik sprawdzenia dokumentacji API

Data: 22.10.2026. Sprawdzenie obejmuje pliki [OpenAPI](openapi.json), [kolekcji Postmana](helpdesk.postman_collection.json) i instrukcji [użytkownika](../user-guide.md). Nazwy widoków i przycisków porównano z kodem React. Nie wykonano nowego odbioru wizualnego w przeglądarce.

## Kontrola formatów i pokrycia

| Sprawdzenie | Wynik |
|---|---|
| OpenAPI 3.0.3 — Swagger Parser 13.1.0 | Poprawna specyfikacja i odnośniki wewnętrzne |
| Kolekcja Postman v2.1 — oficjalny JSON Schema, Ajv Draft-04 1.0.0 | Poprawna struktura do importu |
| Porównanie metod i tras OpenAPI z kodem Express | Wszystkie 15 operacji na 12 ścieżkach, bez brakujących lub dodatkowych operacji |
| Unikalne identyfikatory operacji OpenAPI | Poprawne |

Oficjalny schemat kolekcji pobrano z `schema.getpostman.com`. Narzędzia kontrolne uruchomiono z katalogu tymczasowego poza repozytorium aplikacji. Nie dodano zależności ani tras do działającego HelpDesk.

## Wykonanie kolekcji

Kolekcję uruchomiono przez **Newman 6.2.3**, czyli narzędzie wykonujące żądania i skrypty Postmana. Użyto lokalnego Oracle, osobnego API na wolnym porcie oraz losowych kont klienta i pracownika utworzonych wyłącznie do sprawdzenia. Testowe hasło zawierało m.in. cudzysłów, ukośnik odwrotny i polskie znaki, aby sprawdzić serializację JSON bez ręcznego wstawiania hasła do szablonu.

Wynik: **24 żądania, 42 asercje, 0 błędów**.

Potwierdzono kontrolę serwera/Oracle, kategorie, CSRF, rejestrację, logowanie klienta, profil, listę, utworzenie i edycję pierwszego zgłoszenia, utworzenie/usunięcie drugiego, wylogowanie, logowanie pracownika, profil, podsumowanie, listę pracowników, kolejkę, przypisanie/rozpoczęcie i zamknięcie oraz końcowe wylogowanie. Cookie obsłużył magazyn Newmana; token CSRF i wersje były przekazywane przez skrypty z pliku kolekcji.

Wszystkie **24 odpowiedzi** sprawdzono względem odpowiedniego schematu z OpenAPI. Scenariusz pokrył **15/15 operacji**. Dodatkowy odczyt Oracle potwierdził, że pierwsze zgłoszenie ma `CLOSED` i właściwego prowadzącego, a drugie zostało usunięte.

Po kontroli zamknięto tymczasowy serwer i połączenia, a własne zgłoszenia, konta i sesje testowe usunięto. Nie zmieniano zgłoszeń ani kont użytkownika. W repozytorium nie zapisano rzeczywistych haseł, cookie ani tokenów.

## Co potwierdza ten wynik

Pliki mają poprawny format, obejmują aktualne API i obsługują rzeczywisty scenariusz z Oracle. Wczytanie kolekcji i wykonanie skryptów przez Newmana sprawdza jej działanie jako kolekcji Postmana. Nie jest to potwierdzenie kliknięcia „Import” w desktopowym UI Postmana ani pełny audyt bezpieczeństwa. Błędy uprawnień, CSRF i konfliktów mają oddzielne dowody w [QA-01](../review-2026-10-22.md) i [macierzy odbioru](../acceptance.md).

Ręczny przegląd instrukcji przez lidera i odbiór aplikacji w Chrome/Edge/Firefox pozostają do wykonania. Dokumenty DOC-02 można umieścić na liście „Do sprawdzenia” w Trello.

## Powtórzenie demonstracji

1. Użyj instrukcji [api/README.md](README.md) i lokalnych kont demonstracyjnych.
2. Zaimportuj kolekcję, uzupełnij lokalne zmienne i wykonuj żądania kolejno lub przez Collection Runner. Dla pełnego przebiegu rejestracji podaj nowy e-mail klienta; konto pracownika musi już istnieć.
3. Oczekuj udanych testów odpowiedzi przy każdym żądaniu. Nie przenoś karty do „Gotowe”, jeśli któryś krok się nie powiódł lub wymaga poprawy dokumentacji.
4. Przy zmianie trasy, formularza lub odpowiedzi zaktualizuj OpenAPI, kolekcję i opis, następnie ponów scenariusz na danych demonstracyjnych.
