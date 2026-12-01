# Annexe K — Cadrage Site : démonstrateur V1
01/12/2026 — W-01 du backlog / W-01 à W-04 des spécifications produits.

## Livrable
Assistant public local avec trois cas fictifs, cinq sections optionnelles, deux sections obligatoires, trois objectifs et trois identités visuelles. Le plan Markdown contient l’arborescence monopage, le wireframe textuel, la checklist par section et les points à vérifier. Le HTML exporté est autonome, avec CSS intégré, sans script, formulaire, image externe, domaine ou hébergement. L’aperçu est isolé dans un iframe sandbox sans permissions. Ce n’est pas un générateur de sites multipages, une application ni une IA générative.

## Recette
| ID | Contrôle | Attendu |
|---|---|---|
| WT-01 | 3 cas × 3 objectifs × 3 thèmes | 27 générations cohérentes |
| WT-02 | Sections facultatives | Identifiants uniques, liens locaux, accueil et contact toujours présents |
| WT-03 | Contact optionnel | Aucune coordonnée inventée, formats invalides rejetés |
| WT-04 | Entrées vides, longues, choix forgés | Rejet sans export obsolète |
| WT-05 | Injection HTML | Chaînes échappées en texte et attributs, aucun script ni balise injectée |
| WT-06 | HTML autonome | Aucun appel réseau, une seule H1, navigation interne |
| WT-07 | Quatre largeurs | 320 / 390 / 768 / 1440 : outil et export sans débordement |
| WT-08 | Téléchargements réels | HTML et Markdown non vides et cohérents |
| WT-09 | Sans JavaScript | Champs bloqués, pas de données nommées soumises |
| WT-10 | Modifications après génération | Les exports précédents sont désactivés |

Tests automatisés ajoutés ; statut de CI à vérifier sur SHA exact. Les coordonnées sont affichées comme texte, sans lien actif ni formulaire. Aucune preuve commerciale inventée, zones explicites à compléter. Le prototype doit rester non indexable jusqu’à validation des contenus et de la publication. Les tests humains, Safari/Android physiques, les dix sections réutilisables et les trois prototypes premium commentés restent à produire/valider. Aucun G4/G5.

Le contrôle en production compare dix fichiers publics (pages et assets des deux outils). Il exerce aussi les exports HTML/Markdown du nouveau parcours sur desktop et mobile. Défaut reproduit dans Chromium isolé : un lien #contact dans srcdoc peut sortir du document. L’aperçu utilise about:srcdoc#contact ; l’export conserve #contact pour rester autonome.
