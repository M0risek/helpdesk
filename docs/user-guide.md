# HelpDesk — instrukcja użytkownika i FAQ

Wersja 1.0, 22.10.2026. Instrukcja obejmuje lokalną aplikację po APP-04 i poprawce QA-01. Nazwy przycisków odpowiadają interfejsowi React.

## Rozpoczęcie pracy

Otwórz adres aplikacji otrzymany od osoby prowadzącej instalację. Na komputerze projektu jest to **http://127.0.0.1:5173/**. Aplikacja wymaga działającego serwera i bazy. Jeżeli strona się nie otwiera, zobacz punkt „Uruchomienie lokalne” na końcu instrukcji.

Klient zgłasza problemy i śledzi własne naprawy. Pracownik przyjmuje zgłoszenia wszystkich klientów, przypisuje osobę prowadzącą i aktualizuje status. Obie role używają tego samego formularza logowania; panel zależy od konta.

## Konto klienta

### Rejestracja i logowanie

1. Na stronie logowania wybierz **Utwórz konto**.
2. Podaj imię i nazwisko, e-mail, hasło oraz jego powtórzenie.
3. Wybierz **Utwórz konto**. Po potwierdzeniu zobaczysz formularz logowania.
4. Wpisz ten sam e-mail i hasło, następnie wybierz **Zaloguj się**.

Imię i nazwisko ma 2–120 znaków, hasło 12–128. Adres e-mail musi być unikalny. Wielkie litery i spacje na brzegach e-maila są normalizowane; hasło wpisuj dokładnie. Przycisk przy polu hasła przełącza jego widoczność. Błędne pole otrzymuje komunikat.

Publiczna rejestracja tworzy klienta. Osoba prowadząca instalację tworzy konto pracownika oddzielnie.

### Dodanie zgłoszenia

1. Na pulpicie wybierz **Dodaj zgłoszenie** albo przejdź do **Zgłoszenia → Nowe zgłoszenie**.
2. Podaj tytuł — 3–200 znaków, np. „Laptop nie uruchamia się”.
3. Wybierz kategorię sprzętu: Laptop, Komputer stacjonarny, Drukarka lub Inne.
4. Opisz problem — 10–5000 znaków. Napisz, co się dzieje, od kiedy i co zostało sprawdzone. Licznik pokazuje długość opisu.
5. Wybierz **Wyślij zgłoszenie**. Po zapisie aplikacja otworzy szczegóły z numerem i statusem **Nowe**.

Treść opisu jest zapisywana po usunięciu spacji na jego brzegach. Jeżeli przekroczysz limit, formularz pokaże błąd i zachowa tekst do poprawienia. Po błędzie połączenia możesz ponowić zapis. Jeśli świadomie opuszczasz formularz, skopiuj wcześniej potrzebny szkic — aplikacja nie zapisuje go automatycznie.

### Lista, wyszukiwanie i szczegóły

W menu **Zgłoszenia** widzisz swoje zgłoszenia. Pole **Szukaj zgłoszenia** przeszukuje fragment tytułu lub nazwy kategorii; limit wynosi 100 znaków. Możesz również wybrać **Status** i **Kategoria**. Wybierz **Filtruj**, aby zastosować ustawienia, lub **Wyczyść filtry**, aby przywrócić listę. **Poprzednia/Następna** zmienia stronę, gdy wyników jest więcej. Filtr wraca na pierwszą stronę.

Kliknij tytuł albo strzałkę przy zgłoszeniu, aby zobaczyć opis, kategorię, pracownika i daty. **Odśwież zgłoszenia** pobiera aktualną listę; w szczegółach służy do tego **Odśwież zgłoszenie**. Przycisk odświeżenia szczegółów jest wyłączony podczas edycji lub potwierdzania usunięcia.

### Edycja i usunięcie

W szczegółach własnego zgłoszenia o statusie **Nowe** wybierz **Edytuj zgłoszenie**. Zmień tytuł, kategorię lub opis, następnie wybierz **Zapisz zmiany**. **Anuluj** opuszcza edycję bez zapisu.

Aby usunąć własne nowe zgłoszenie, wybierz **Usuń zgłoszenie**, przeczytaj potwierdzenie i wybierz **Potwierdź usunięcie**. **Zachowaj zgłoszenie** anuluje operację. Usunięcie jest trwałe. Zgłoszenie może być edytowane/usunięte także wtedy, gdy jest przypisane, ale nadal ma status Nowe.

Po rozpoczęciu obsługi przez serwis zgłoszenie jest dla klienta dostępne do odczytu. Przyciski edycji i usunięcia znikają.

## Konto pracownika

### Wejście do panelu

Zaloguj się e-mailem i hasłem konta pracownika. Jeśli jesteś na koncie klienta, najpierw wybierz **Wyloguj się**. Panel pracownika ma oznaczenie **Pracownik**; pulpit pokazuje liczbę klientów i wszystkich zgłoszeń. Konto pracownika nie powstaje przez formularz rejestracji klienta.

### Przyjęcie i zakończenie obsługi

1. Otwórz **Zgłoszenia**. Zobaczysz kolejkę wszystkich klientów.
2. Otwórz szczegóły wybranego zgłoszenia.
3. W sekcji **Obsługa zgłoszenia** wybierz **Pracownik prowadzący** albo użyj **Przypisz do mnie**.
4. Dla nowego zgłoszenia wybierz status **W trakcie** i naciśnij **Zapisz obsługę**. Sam przycisk „Przypisz do mnie” ustawia pole formularza; zapis wymaga „Zapisz obsługę”.
5. Po zakończeniu naprawy wybierz **Zamknięte** i ponownie **Zapisz obsługę**.

Można najpierw przypisać pracownika, pozostawiając status Nowe. Rozpoczęcie i zamknięcie wymagają przypisania. Statusy przechodzą kolejno; nie można pominąć etapu, cofnąć ani ponownie otworzyć zamkniętego zgłoszenia. Podczas obsługi można zmienić prowadzącego. Zamknięte zgłoszenie pozostaje do odczytu.

Pracownik zmienia przypisanie i status. Tytuł, opis, dodawanie i usuwanie zgłoszeń należą do klienta. Dodatkowy filtr **Przypisanie** pozwala wyświetlić zgłoszenia **Przypisane do mnie** lub **Nieprzypisane**.

## Pozostałe widoki i wylogowanie

**Pulpit** zawiera skróty i informacje o koncie/serwisie. **Kategorie wsparcia** pozwalają wyszukać kategorię po nazwie lub opisie. **Moje konto** pokazuje imię, e-mail i rolę; obecna wersja nie ma formularza zmiany tych danych ani hasła.

**Odśwież dane** aktualizuje dane pulpitu. **Wyloguj się** kończy sesję. Odświeżenie strony zachowuje aktywne logowanie, a godzina bez aktywności powoduje wygaśnięcie sesji. Po komunikacie o wygaśnięciu zaloguj się ponownie.

## Komunikaty i FAQ

| Pytanie / komunikat | Co zrobić |
|---|---|
| „Konto z tym adresem e-mail już istnieje” | Użyj istniejącego konta albo innego e-maila. Rejestracja nie zmienia istniejącej roli. |
| Nieprawidłowy e-mail lub hasło | Sprawdź dane i wielkość liter hasła. Używasz hasła aplikacji, a nie hasła Oracle. |
| Zbyt wiele prób | Odczekaj 15 minut. Logowanie i rejestracja mają wspólny limit prób z jednego IP. |
| Nie pamiętam hasła | W tej wersji nie ma automatycznego resetu. Zgłoś problem osobie prowadzącej instalację; nie wysyłaj jej swojego hasła. |
| Chcę zalogować się jako pracownik | Potrzebujesz konta STAFF utworzonego przez operatora. Logowanie odbywa się przez zwykły formularz. |
| Nie widzę zgłoszenia innego klienta | Konto klienta ma dostęp tylko do własnych zgłoszeń. Cała kolejka jest dostępna pracownikowi. |
| Brak zgłoszeń na liście | Wybierz „Wyczyść filtry” i „Odśwież zgłoszenia”; sprawdź właściwe konto i stronę wyniku. |
| Nie mogę edytować lub usunąć | Klient może zmieniać tylko swoje zgłoszenia o statusie Nowe. |
| „Zgłoszenie zostało zmienione” | Ktoś zapisał nowszą wersję. Skopiuj potrzebne własne poprawki i wybierz „Pobierz aktualne zgłoszenie”. Pobranie zastąpi szkic danymi z serwera. |
| Zgłoszenie jest właśnie zapisywane | Poczekaj chwilę i ponów operację; przy konflikcie pobierz aktualne zgłoszenie. |
| Sesja formularza wygasła | Wyślij formularz ponownie; aplikacja pobierze świeży token. Jeżeli wygasło logowanie, zaloguj się. |
| Baza lub serwis są niedostępne | Zachowaj potrzebny szkic i użyj „Spróbuj ponownie”. Jeżeli błąd trwa, zgłoś go operatorowi wraz z czynnością i komunikatem. |
| Czy mogę dodać zdjęcie, wysłać czat lub otrzymać e-mail? | Te funkcje są poza zakresem bieżącej wersji. Problem opisz tekstem. |
| Czy zamknięte zgłoszenie można ponownie otworzyć? | Obecna wersja traktuje zamknięcie jako końcowe. Kolejny problem wymaga nowego zgłoszenia klienta. |
| Czy telefon jest obsługiwany? | Interfejs ma układ responsywny. Pełne sprawdzenie na różnych przeglądarkach i szerokościach pozostaje częścią odbioru. |

## Uruchomienie lokalne — osoba prowadząca instalację

Otwórz folder `helpdesk` w VS Code. Jeśli środowisko jest już przygotowane, uruchom w terminalu:

```powershell
npm.cmd run dev
```

Pozostaw terminal otwarty i wejdź na `http://127.0.0.1:5173/`. Oracle musi działać. Zakończenie pracy: **Ctrl+C**. Przygotowanie nowej instalacji opisują [README projektu](../README.md), [backend](../backend/README.md) i [baza](../database/README.md).

Konto pracownika tworzysz w drugim, interaktywnym terminalu folderu `helpdesk`:

```powershell
npm.cmd --prefix backend run staff:create
```

Podaj imię, nowy e-mail i dwukrotnie hasło 12–128 znaków. Znaki hasła są ukryte. Po komunikacie o utworzeniu STAFF zaloguj się w aplikacji. Nie trzeba tworzyć osobnego konta połączenia Oracle dla każdego klienta lub pracownika.

Instrukcja powstała na podstawie kodu i istniejących testów. Nie jest nowym potwierdzeniem odbioru przeglądarkowego; jego wyniki zapisujemy w [protokole](acceptance.md).
