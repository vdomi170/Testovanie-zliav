README: zlavy-bookmarklet.js

Skript na overenie zliav v e-shopoch. Používateľ klikne na pôvodnú cenu, výšku zľavy a zľavnenú cenu, skript prepočíta zľavu a zobrazí výsledok (OK / UPOZORNENIE / CHYBA). Skript je univerzálny, nie je viazaný na konkrétny e-shop. Vygenerovala ho AI (Claude).

Čo je v súbore

Súbor zlavy-bookmarklet.js obsahuje celý kód skriptu v čitateľnej podobe (bez komentárov). Samotný nie je pripravený na vloženie do záložky. Do záložky sa vkladá jednoriadková verzia s predponou javascript:, ktorú dostanete takto:

Otvorte zlavy-bookmarklet.js, odstráňte zlomy riadkov a medzery na začiatku riadkov, aby bol kód v jednom riadku.
Na začiatok pridajte javascript:.
Znak # v kóde (farby v štýloch, napr. '#1e293b') nahraďte zápisom \x23, lebo # v URL záložky robí problémy. Znak % sa v kóde nepoužíva, skript ho vytvára cez String.fromCharCode(37).
Výsledok vložte do poľa URL novej záložky.
Použitie
Otvorte stránku produktu so zľavou a kliknite na záložku. Hore sa zobrazí tmavá lišta.
Kliknite postupne na:
pôvodnú cenu (pred zľavou),
výšku zľavy (napr. -20 % alebo -15 €), prípadne použite „Preskočiť zľavu“,
zľavnenú (aktuálnu) cenu.
Zobrazí sa okno s výsledkom (rovnaký výpis je aj v konzole, F12).
Skript zrušíte klávesom Esc alebo tlačidlom „Zrušiť“.
Čo skript kontroluje
Zľava v percentách: očakávaná cena = pôvodná × (1 − zľava / 100). Rozdiel do 0,01 € je OK, rozdiel zľavy do 0,5 p. b. je upozornenie na zaokrúhlenie, inak chyba.
Zľava v eurách: očakávaná cena = pôvodná − zľava.
Ďalšie kontroly: zľavnená cena je nižšia ako pôvodná, ceny sú kladné čísla, vypíše sa skutočná zľava v € a %.
Formáty cien: 1 299,90 €, 1.299,90, 1,299.90, 79,90.

Ručne treba overiť: či bola pôvodná cena skutočne platná (najnižšia cena za 30 dní), či ide o cenu s DPH a zľavy typu „od–do“.

Hlavné časti kódu
Časť	Úloha
num(t)	Prevod textu ceny na číslo
txt(el)	Text kliknutého prvku (pri rozdelenej cene vyšplhá k rodičovi)
horná lišta, show	Inštrukcie a tlačidlá
hl, over, block, click, key	Zvýraznenie, zachytenie kliknutia bez spustenia akcií stránky, Esc
cleanup	Odstránenie lišty a listenerov
calc	Výpočet a vyhodnotenie
Obmedzenia
Niektoré weby majú ochranu (CSP), ktorá bookmarklety blokuje, a vtedy sa nič nestane.
Cena rozdelená do viacerých tagov alebo v shadow DOM nemusí byť zachytená správne.
Výpis používa symbol „€“ aj pri iných menách.
Skript bol overený kontrolou syntaxe a testom čítania cien, na reálnych e-shopoch sa testuje v 2. časti úlohy.
