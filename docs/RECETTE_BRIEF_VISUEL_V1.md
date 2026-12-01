# Annexe M — Brief Visuel V1
01/12/2026 — V-01 à V-03 et V-05/V-06 des spécifications.
  
Quatre formats numériques (1080×1080, 1080×1350, 1600×600, 1280×720), trois compositions, trois cas fictifs, textes et palette modifiables. Le SVG est généré par une composition déterministe, sans IA générative ni ressource externe. PNG rasterisé par Canvas à la taille native ; Markdown documentaire. Le rendu des polices système dépend de l'environnement. Aucun engagement de conformité à l'impression.

| ID | Contrôle | Attendu |
|---|---|---|
| VT-01 | 3 cas × 4 formats × 3 styles | 36 compositions valides |
| VT-02 | Contraste | seuil 4,5:1 texte/fond ; couleur du texte CTA choisie entre noir et blanc |
| VT-03 | Longueur et marges | découpe et taille bornées ; rejet si impossible |
| VT-04 | Champs invalides / injection XML | rejet ou échappement, aucun script ni ressource externe |
| VT-05 | SVG | dimensions exactes, texte éditable, pas d'image ou lien externe |
| VT-06 | PNG | signature PNG et dimensions natives |
| VT-07 | Brief | hiérarchie, palette, checklist, sans faits inventés |
| VT-08 | Mobile / bureau | 320/390/768/1440, export réel et sans débordement |
| VT-09 | Modification | exports précédents désactivés, résultat asynchrone périmé ignoré |
| VT-10 | Sans JavaScript | formulaire bloqué, aucun champ nommé |

Tests et recette de production à confirmer sur SHA exact. Les contrôles de contraste ne garantissent pas l'accessibilité globale ni la lisibilité sur tous supports. Le pack premium de dix gabarits, droits, support et recette terrain restent distincts. Aucune vente.
