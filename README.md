# Szosa

A photoreal racing game that runs in the browser, on a phone or a computer. Nothing to install.

**[Play / Zagraj](https://robertnowakgrafik.github.io/szosa/)** · [Case study on Behance](https://www.behance.net/gallery/260607079/Szosa-Photoreal-Browser-Racing-Game-threejs-Claude)

![Driving through a house](zrzuty/przez-dom.jpg)

- **Drive through the house.** Hit a house, shop or block fast enough and the wall cracks into thin irregular slabs and thousands of small shards. What loses its support falls. Fences, lamp posts and traffic lights break as well.
- **Real interiors.** Shops, warehouses and apartment blocks have floors, shelves with goods, partition walls, columns, furniture and lamps. All of it scatters when you hit it. Parked cars have mass: they slide, spin, crumple and push the next one.
- **Real damage.** The car body is a lattice of 215 points and 1,810 beams that bend, harden and snap. Panels fall off, windows shatter, the paint is scratched to bare metal.
- **Weather changes the driving.** Rain, snow and ice change the grip under each wheel, and fog takes the view away. Stopping from 100 km/h with the modern handling setting: 34 m on dry asphalt, 50 m on wet, 91 m on snow, 225 m on ice.
- **Frosty sun.** Low winter light, snow thrown up by the wheels, and sheets of ice that mirror the sky. The car slides exactly where you can see the ice: 24 m to stop from 50 km/h instead of 14 m on snow.
- **Eight locations,** each with four fixed routes and any number of random ones.
- **Police** in five chase levels, or switched off.
- Interface in English and Polish.

| | |
|---|---|
| ![Damage](zrzuty/zniszczenia.jpg) | ![Rain from the driver's seat](zrzuty/kabina-deszcz.jpg) |
| ![A house after the crash](zrzuty/burzenie.jpg) | ![Snow](zrzuty/pogoda-snieg.jpg) |
| ![Frosty sun in the forest](zrzuty/mrozne-slonce.jpg) | ![Ice on the road](zrzuty/lod.jpg) |
| ![Police chase](zrzuty/poscig.jpg) | ![Suburbs at dusk after rain](zrzuty/przedmiescia-zmierzch.jpg) |

## Controls / Sterowanie

| Keys | |
|---|---|
| W A S D, arrows | throttle, brake, steering / gaz, hamulec, skręt |
| Space, Shift | handbrake, nitro / ręczny, nitro |
| C, R, N | camera, repair, back to the road / kamera, naprawa, na trasę |
| T, O, K, L, P, F | slow motion, obstacles, police, lights, autopilot, frame counter / zwolnienie, przeszkody, policja, światła, autopilot, licznik klatek |

A gamepad works too. On a phone the buttons are on the screen.

## Po polsku

Szosa to gra wyścigowa w przeglądarce, na telefon i komputer, bez instalacji. Karoseria naprawdę gnie się przy zderzeniu, domy, płoty i słupy pękają na drobne kawałki, a deszcz, śnieg i lód zmieniają hamowanie i skręcanie. Nowa pogoda „Mroźne słońce” dodaje niskie zimowe światło i płaty lodu, na których auto naprawdę się ślizga. Osiem lokacji, trasy stałe i losowe, policja z wyłącznikiem.

## Run it locally / Uruchomienie u siebie

**Code → Download ZIP**, unpack, then `URUCHOM.bat` on Windows or `./uruchom.sh` on macOS and Linux. The game opens at `http://localhost:8000`. Opening `index.html` directly will not work. An internet connection is needed, because three.js and Jolt load from jsDelivr.

## Feedback / Uwagi

Found a bug? Open an [issue](https://github.com/robertnowakgrafik/szosa/issues) with the device, the browser and a screenshot. / Zgłoś błąd w [issues](https://github.com/robertnowakgrafik/szosa/issues): urządzenie, przeglądarka i zrzut ekranu.

## Credits and licences

Direction, design and testing: Robert Nowak. Code written with Claude.

- Player car: “Generic USA/EU Station wagon”, anserkon (Sketchfab, CC BY 4.0), modified.
- Steering wheel and calipers: CarConcept, Eric Chadwick and Darmstadt Graphics Group (Khronos glTF Sample Assets, CC BY 4.0).
- Traffic: “Generic passenger car pack” and “Generic civil service vehicles pack”, comrade1280 (Sketchfab, CC BY 4.0), modified.
- Arms: “FPS Arms with Advanced Rig”, bionic_leaf (Sketchfab, CC BY 4.0), modified.
- Plants, ground, sky: Poly Haven (CC0). Facades: ambientCG (CC0).
- Sounds from Freesound (FSD50K). CC BY 4.0: toadpuppy, sandyrb, Halleck, shortshorts, TheScarlettWitch89, YleArkisto, Otakua, D W, Soundholder, Marth8880, kwahmah_02, CGEffex, CosmicEmbers, cmusounddesign, barrigan, ScottFerguson1. CC0: Chippy569, HoBoTrails, Johnnyfarmer, adcbicycle, rodincoil, Adam_N, FxKid2, lluiset7, martian, alexftw123, kmyers1316, Pól, RutgerMuller, toiletrolltube, Sevin7, iut_Paris8, kb7clx, PauliusI, qubodup, Link-Boy, newagesoup, mickyman5000, EagleStealthTeam, musicmasta1.
- Pedestrians: MakeHuman and MPFB (CC0), clothes changed.
- three.js and Jolt Physics: MIT.

Shop names, signs and badges are invented.
