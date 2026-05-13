endpoint administracyjny (na osobnym porcie): /admin/invitation

- admin wpisuje podstawowe dane użytkownika (name, surname, age)
- admin generuje token do rejestracji z tymi danymi
- token jest valid przez 5 minut
- użytkownik wchodząc na endpoint /register?token=(token) może się zarejestrować
- dane użytkownika wpisane przez administratora na ten token rejestracji zostają przepisane na nowo stworzonego użytkownika w tabeli Users z emailem i hasłem (hash) wpisanymi przez użytkownika na publicznym endpoincie

endpoint do rejestracji (publiczny port): /auth/register

- użytkownik wysyła żądanie przez link od administratora
- sprawdzany jest zawarty token w bazie danych (tabela Invitations), czy istnieje, czy nie wygasł, czy nie został użyty
- użytkownik może wpisać swoje dane: email, hasło do rejestracji
- walidacja hasła: min 8 znaków, max 20 znaków, wielka litera, cyfry. Walidacja emaila - przez zod
- hashowane hasło jest zapisywane w bazie wraz z emailem

endpoint do potwierdzenia danych logowania (publiczny port): /auth/me

- użytkownik wysyła żądanie z emailem i hasłem
- wstępna walidacja hasła i maila jw.
- porównywane są dane z tymi zapisanymi w bazie, hashowanie z bcrypt.
- zwracany jest token JWT (valid 7 dni, httponly cookies)

endpoint do werifikowania JWT (na osobnym porcie): /auth/token

- wysyłanie żądania z credentials
- sprawdzenie tokena z cookies
- zwrot wiadomości
