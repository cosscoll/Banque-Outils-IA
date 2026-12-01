# Annexe L — Cartographe du flux V1
01/12/2026 — A-01 (backlog), A-01 à A-07 (spécifications).

Le démonstrateur est documentaire : il n'interprète pas les conditions métier et ne connecte aucun service. Les hypothèses sont choisies par l'utilisateur. Ne jamais renseigner de données réelles. L'accord humain est une simulation explicite, pas un consentement réel. Les fichiers Markdown et JSON ne sont pas des workflows exécutables.

| ID | Contrôle | Attendu |
|---|---|---|
| AT-01 | 3 cas × 5 scénarios × 3 décisions | 45 résultats déterministes |
| AT-02 | Entrée incomplète | arrêt avant brouillon |
| AT-03 | Condition non satisfaite | arrêt avant brouillon |
| AT-04 | Doublon explicite / répétition réelle dans l'onglet | aucun traitement répété |
| AT-05 | Refus et délai expiré | aucune action simulée |
| AT-06 | Canal indisponible après accord | arrêt et repli manuel, sans nouvel essai automatique |
| AT-07 | Succès | accord avant action simulée ; realAction et executable toujours false |
| AT-08 | Saisies invalides, injection et choix forgés | rejet ou texte échappé, aucun DOM HTML injecté |
| AT-09 | Exports | JSON documentaire et Markdown cohérents, désactivation si les paramètres changent |
| AT-10 | 320/390/768/1440, sans JS | pas de débordement, formulaire bloqué sans JS |

Historique des références fictives en mémoire de l'onglet : seul un succès simulé marque la référence ; changer le plan efface l'historique. Le test d'erreur ne démontre pas l'idempotence d'un vrai connecteur. En déploiement réel, traiter l'incertitude, les droits, les coûts et le retour arrière séparément. Aucun achat, hébergement, planification ou exécution réelle. Recette externe, droits et support à valider. A-02 (bibliothèque de 10 workflows + 3 cas) reste une livraison distincte.
