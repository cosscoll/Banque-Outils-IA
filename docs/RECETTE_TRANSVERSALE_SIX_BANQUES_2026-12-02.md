# Annexe P — Recette transversale six banques
02/12/2026 · SOC-04/SOC-05, G3 et préparation G4.

## Référence avant changement
Main f19c4da8d2d6b65785c7aae1dc51201b36c869b5. PR #26/#27 : recette publique success. Six démonstrateurs locaux, 18 cas fictifs, six candidats privés (169 fichiers, 163 empreintes contrôlées dans le sprint précédent). Aucun G4 ou G5 validé.

## Constats et corrections
- UX-01 : les liens directs gratuits étaient relégués dans un paragraphe après les six cartes. Chaque carte conserve l'accès à la banque et reçoit une action gratuite distincte avec cas prérempli. Pas de lien imbriqué, aucun CTA de paiement.
- UX-02 : les formulaires longs (Storyboard, Matrice) rendaient le résultat difficile à retrouver sur mobile. Les six outils partagent un accès au résultat après disponibilité de l'export, et un retour aux paramètres. Le focus est déplacé seulement sur action explicite ; aucun défilement automatique, ni changement du fragment de cas.
- UX-03 : les limites et la perte des données à la fermeture étaient présentées de façon disparate. Guide en trois étapes, rappel de sauvegarde par export, distinction entre modèle/calcul local et IA connectée.
- UX-04 : la vérification publique couvrait une route par outil. La CI navigateur ajoute les 18 cas, la navigation clavier à 390/1440, contrôle des liens directs et absence de requête fetch/XHR pendant la génération initiale. La recette de production ajoute la navigation directe et le focus à la recette existante.

## Critères d'acceptation
| Test | Attendu |
|---|---|
| P-01 | Six cartes, deux actions distinctes, aucun achat |
| P-02 | 18 cas chargés et résultat généré |
| P-03 | Lien résultat masqué avant export disponible, focus au résultat après activation clavier |
| P-04 | Retour aux paramètres, fragment de cas inchangé |
| P-05 | Aucun débordement à 390/1440, pas d'erreur JS détectée |
| P-06 | Champs bloqués sans JS, aucun ajout de réseau ou stockage |
| P-07 | Tests de production sur SHA exact, hash des nouveaux assets |

## Recette terrain — non réalisée
Recruter avec accord explicite au moins 3 personnes débutantes par banque (participants éventuellement communs, observations distinctes). Fournir le ZIP privé hors dépôt public et une tâche fictive. Évaluer sans assistance : trouver le bon outil, ouvrir le fichier, modifier le modèle, générer un résultat, exporter et retrouver le fichier, expliquer les limites. Critères : tâche terminée sans aide, résultat utilisable selon grille, limites comprises, absence de défaut bloquant. Tester également appareil iOS/Safari, Android/Chrome et ordinateur avec logiciel cible. Ne pas saisir de données clients ni d'informations identifiantes. Aucun résultat humain fabriqué ; droits, conditions et support restent à valider.

Le contrôle clavier automatisé n'est pas un audit complet WCAG ; les performances sur appareils physiques, lecteurs d'écran, et logiciels tiers restent à vérifier. Les six candidats ne sont pas des offres commercialisables.