# Calcul Puissance — PWA Android

Application web installable (PWA) reproduisant la feuille Excel « Feuille calcul puissance » :
calcul de **S** (apparente), **P** (active), **Q** (réactive) et **I** (courant), en
**triphasé** et **monophasé**, avec **facteur de puissance cosφ** et **rendement η**.

## Formules

| Régime | S (VA) | P (W) | Q (VAR) | I (A) |
|---|---|---|---|---|
| Triphasé | √3·U·I | √3·U·I·cosφ | √3·U·I·sinφ | P / (√3·U·cosφ·η) |
| Monophasé | U·I | U·I·cosφ | U·I·sinφ | P / (U·cosφ·η) |

avec sinφ = √(1 − cos²φ) et S² = P² + Q².
Unités : V ou kV, W ou kW — le facteur 1000 est géré automatiquement.

## Fichiers

- `index.html` — interface (deux modes : « Puissances (U, I → P, Q, S) » et « Courant & Puissances (P ou S, U → I) », la saisie pouvant se faire via la puissance active P **ou** la puissance apparente S)
- `style.css` — thème sombre, responsive mobile
- `app.js` — calculs, exemples pré-remplis, sauvegarde de la saisie (localStorage)
- `manifest.json`, `sw.js` — installation sur l'écran d'accueil + fonctionnement hors-ligne
- `icons/` — icônes SVG et PNG (192/512)

## Lancer en local

```bash
cd "app android"
python3 -m http.server 8642
# puis ouvrir http://localhost:8642
```

## Installer sur Android

1. Servir le dossier en **HTTPS** (obligatoire pour l'installation ; en local, `localhost` suffit).
2. Ouvrir l'URL dans Chrome Android → menu ⋮ → **Ajouter à l'écran d'accueil**.
   L'app s'ouvre alors en plein écran, comme une application native, y compris hors-ligne.

## Vérification (valeurs de la feuille Excel)

- 16 350 kVA sous 14,25 kV → I = 662,43 A ✓
- 18 500 W, 230 V, cosφ 0,85 → I = 54,63 A ✓
- 690 V, 1 170 A, cosφ 0,85 → P = 1 188,54 kW ✓
- Monophasé : 300 VA sous 230 V → I = 1,3043 A ✓
- Rendement : P utile = P × η (ex. 18 500 × 0,952 = 17 612 W) ✓
