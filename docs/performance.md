# Pomiar wydajności zgłoszeń

[Wymaganie NFR-07](requirements.md) przewiduje 1000 syntetycznych zgłoszeń, 10 równoczesnych użytkowników i 60 sekund pomiaru. Czas p95 listy i szczegółów ma wynosić najwyżej 2 s, a udział odpowiedzi 5xx ma być mniejszy niż 1%.

## Wynik z 26.11.2026

Pomiar lokalny na Windows 11 Home (14 procesorów logicznych, ok. 15 GB RAM), Node.js 24.15.0, Express i Oracle Database Free (lokalny `FREEPDB1`, pula do 4 połączeń). Backend i klient pomiaru działały na tym samym komputerze przez HTTP. Dziesięć aktywnych sesji klienckich wykonywało po jednym odczycie na sekundę, naprzemiennie listę i szczegóły. Każda sesja miała dostęp do 100 własnych zgłoszeń.

| Odczyt | Próby | p95 |
|---|---:|---:|
| Lista zgłoszeń | 300 | 38,8 ms |
| Szczegóły zgłoszenia | 300 | 28,0 ms |

600 odczytów, 0 nieudanych, 0% odpowiedzi 5xx. Kryterium spełnione dla tego scenariusza. Skrypt usunął dane przygotowane do pomiaru. Scenariusz dotyczy krótkich opisów, odczytów konta klienta i połączenia lokalnego. Wynik na docelowym hostingu będzie zależał również od sieci, danych i zasobów serwera.

## Powtórzenie

Na lokalnej bazie deweloperskiej przygotuj tabele, kategorie i sesje zgodnie z [instrukcją Oracle](../database/README.md). W terminalu folderu `helpdesk` uruchom:

```powershell
npm.cmd --prefix backend run test:performance
```

Pomiar startuje własny serwer na wolnym porcie. Przygotowuje unikalne konta, loguje je i sprawdza dane przed rozpoczęciem pomiaru. Czas obejmuje cały odczyt HTTP wraz z przetworzeniem odpowiedzi. p95 obliczane jest osobno dla udanych odczytów, metodą najbliższej rangi. Po pomiarze skrypt usuwa utworzone przez siebie konta, zgłoszenia i sesje. Zapisz wynik, użyty commit i konfigurację środowiska, jeśli powtarzasz pomiar do odbioru.
