# Annexe O — Matrice de sources V1
02/12/2026 — Q-01 à Q-04 et Q-06.

Démonstrateur local : deux ou trois options, trois critères à poids entier 1–100, notes entières 0–5 facultatives, trois sources au maximum. Moyenne pondérée = somme(note × poids) / somme(poids). Un score requiert chaque note, justification et référence à une source renseignée. Un champ vide est indéterminé, jamais remplacé par zéro. Aucun classement global si une option est incomplète ; aucune recommandation automatique. Les sources fictives sont explicitement signalées. Les liens ne sont jamais visités ; les contradictions reposent sur une déclaration humaine.

| ID | Contrôle | Attendu |
|---|---|---|
| QT-01 | Trois cas fictifs | résultats déterministes et caveats |
| QT-02 | Poids normalisés | score indépendant d'un facteur commun |
| QT-03 | Note absente / zéro | indéterminé distinct de 0 |
| QT-04 | Justification ou source manquante | score indéterminé |
| QT-05 | Date/lien manquant, contradiction | alerte |
| QT-06 | URL/date/type/poids/note forgés | rejet |
| QT-07 | Exports CSV/MD | historique, preuves, critères, alertes et neutralisation des formules |
| QT-08 | 320/390/768/1440 | sans débordement, exports réels |
| QT-09 | Modification / sans JS | anciens exports désactivés ; formulaire bloqué sans JS |
| QT-10 | Aucun accès réseau à une source | pas de vérification automatique |

Les scores ne certifient pas les preuves. Les tests ne valident pas les données réelles, les logiciels tiers, la conformité métier ou la décision. Kit privé Q-02 et validation G4/G5 distincts.
