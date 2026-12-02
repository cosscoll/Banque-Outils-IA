# Annexe D — Backlog d'exécution et critères de passage des lots
Banque Outils IA · V1.1 · 02/11/2026. Référentiel de pilotage rattaché au cahier des charges principal.

## D.1. Légende (anti-faux-avancement)
- **Vérifié** = preuves techniques consultées (SHA, workflow, capture/rapport ou test) sur le périmètre exact.
- **Partiel** = une partie est livrée mais le critère final n'est pas rempli.
- **Documenté** = les instructions/spécifications existent, pas le produit opérationnel.
- **À faire** = ni produit ni preuve complète. **Bloqué** = dépend d'une décision, d'une ressource réelle ou d'un contrôle.
- **P0** nécessaire à la qualité/sécurité du lot immédiatement prioritaire ; **P1** avant vente ; **P2** amélioration après preuve de valeur.
- Taille **S/M/L** = estimation comparative, jamais délai contractuel, coût ni consommation de quota.

## D.2. Référence technique vérifiée au 02/12/2026
- Main 7af9f1f9025924c0e1e898819eca7dac31951ec6 (PR #31). Node et Chromium PR réussis ; Pages et recette publique [46841300167](https://github.com/cosscoll/Banque-Outils-IA/actions/runs/46841300167) réussis. Six démonstrateurs et centre d'aide vérifiés.
- Six candidats privés : 169 fichiers, 62 modèles principaux, 18 cas ; contrôles techniques réalisés aux sprints précédents. 0/18 observations humaines ; aucun G4/G5.
- États ci-dessous actualisés sur cette référence, hors nouveau lot d'audit en recette. Les journaux historiques sont conservés.

## D.3. Backlog priorisé — livrables et critères concrets

### Lot L0 — fiabilité du socle et premier outil
| ID | Priorité / taille | Tâche | Critère de réussite | Preuve / état |
|---|---|---|---|---|
| SOC-01 | P0/S | Tests Node cohérents avec Obscure Pop | Catalogue, 5 cartes, 6 showrooms, menu et outil testés | Vérifié : tests Node récurrents |
| SOC-02 | P0/M | QA navigateur responsive sur site courant | Rendu + parcours desktop/mobile automatisés | Vérifié Chromium ; appareils physiques à faire |
| SOC-03 | P0/S | Vérifier livraison main→Pages | SHA public conforme, build et HTTP/interaction vérifiés | Vérifié #31 : 46841300167 |
| SOC-04 | P0/M | Revue manuelle iOS/Android + clavier | 320/390/768/1440, Safari iOS/Chrome Android, focus, overflow, animations | Partiel : focus et largeurs automatisés ; iOS/Android réels à faire |
| SOC-05 | P0/M | Audit temps de chargement et accessibilité | Mesures lab/terrain si possibles, anomalies priorisées | Partiel : overflow et focus ; audit AA/performance terrain restant |
| R-01 | P0/S | Outil de rédaction local public | 3 canaux, 3 tons, édition, copie/export, champs validés, aucune API | Vérifié démo : PR #20–22 et recettes suivantes |
| R-02 | P0/M | Corriger qualité grammaticale du moteur | 20 entrées fictives couvrant articles, élisions, pronoms, ponctuation | Vérifié automatiquement ; relecture humaine restante |
| R-03 | P0/M | Recette de novices | 3 indépendants sans aide obtiennent un résultat pertinent et expliquent ses limites | Bloqué : 0/3 novices |
| R-04 | P0/M | Inventaire des 12 modèles privés | Chaque modèle a usage, champs, exemple et contrôle, aucun fait inventé | Candidat V0.4 : 12 modèles contrôlés |
| R-05 | P0/M | Trois cas pratiques finalisés | Contexte→entrée→brouillon→relecture→sortie pour chacun | Candidat V0.4 : 3 cas fictifs contrôlés |

### Lot L1 — banque Rédaction finie et valeur démontrée
| ID | Priorité / taille | Tâche | Critère de réussite | État |
|---|---|---|---|---|
| R-06 | P0/M | Guide réellement pédagogique | Méthode explicite + instructions bureau/mobile, captures autorisées | Guide candidat produit ; recette novice restante |
| R-07 | P0/S | Checklist métier, prospection et confidentialité | Peut être remplie sans logiciel externe | Checklist candidat et publique testée |
| R-08 | P0/M | Empaqueter ZIP privé v1 | 8 composants STD-01..08, inventaire, checksum, version et guide | Candidat V0.4, 29 fichiers ; V1 commerciale non acceptée |
| R-09 | P0/M | Recette ZIP hors contexte GitHub | Ouvrir le ZIP sur deux OS et mobile, exports et instructions conformes | Partiel : Chromium injecté ; OS/mobile réels à faire |
| R-10 | P1/M | 5 entretiens sur valeur et prix | Transcription anonymisée, objections, demande et scénarios réels | Bloqué : aucun entretien réel |
| R-11 | P1/S | Fiche produit véridique | Une phrase de valeur, fichiers réels, limites et coûts explicités | Inventaire candidat publié #30 ; fiche commerciale finale non approuvée |
| LIC-01 | P0/M | Registre droits du pack pilote | Pour chaque asset origine/licence/redistribution/notice | Registre 169 fichiers préparé ; droits non validés |

### Lot L2 — industrialisation des cinq autres banques
| ID | Priorité / taille | Tâche | Critère de réussite | État |
|---|---|---|---|---|
| W-01 | P1/L | Outil Cadrage Site | Arborescence export Markdown et prototype HTML local accessible | Vérifié démo #23 |
| W-02 | P1/M | 10 gabarits + 3 cas Sites | Cas complets, zéro faux avis / zéro secret | Candidat privé 24 fichiers ; G4 restant |
| A-01 | P1/L | Cartographe et simulateur de flux | Branches approbation/refus/doublon/erreur, zéro action réelle | Vérifié démo #24 |
| A-02 | P1/M | 10 workflows pédagogiques + 3 cas | Dépendances et coûts tiers indiqués | Candidat privé 23 fichiers ; G4 restant |
| V-01 | P1/L | Brief visuel + gabarits éditables | Export original, mobile, droits image/police vérifiés | Vérifié démo #25 ; licence commerciale restante |
| V-02 | P1/M | 10 modèles + 3 cas Visuel | Variantes accessibles, pas de ressource sans licence | Candidat privé 28 fichiers ; G4 restant |
| M-01 | P1/L | Storyboard audio/vidéo local | CSV/TXT, durées cohérentes, aucun asset sans autorisation | Vérifié démo #26 |
| M-02 | P1/M | 10 scripts + 3 cas Médias | Modes 15/30/60 sec, droits et sous-titres | Candidat privé 30 fichiers ; G4 restant |
| Q-01 | P1/L | Matrice sources et comparaison | CSV/MD, date/auteur/incertitude, alerte contradiction | Vérifié démo #27 |
| Q-02 | P1/M | 10 modèles + 3 cas Recherche | Aucune source fictive présentée comme factuelle | Candidat privé 35 fichiers ; G4 restant |

**Règle d'arbitrage** : aucun outil d'une banque suivante n'est déclaré « terminé » tant que les cas d'erreur, formats d'export, modèles et guide ne sont pas vérifiés. Les ordres de lots sont une proposition de dépendances, pas une activation automatique.

### Lot L3 — préparation commerciale / décision propriétaire obligatoire
| ID | Priorité / taille | Tâche | Critère de réussite | État |
|---|---|---|---|---|
| MKT-01 | P0/M | Contact privé sans GitHub | Formulaire professionnel fiable et mentions RGPD | Partiel : aide locale #31 ; canal privé bloqué |
| MKT-02 | P0/M | Plateforme e-commerce compatible | Hébergement principal hors GitHub Pages, coûts et contrat validés | Bloqué : choix/autorisation |
| LEG-01 | P0/L | Identité vendeur, mentions légales, CGV, rétractation | Documents avec informations réelles et revue professionnelle | Bloqué : identité et revue professionnelle |
| LEG-02 | P0/M | RGPD et sous-traitants | Registre finalités, durées, droits, DPA/prestataires selon le cas | Bloqué : contrats, finalités et notices réels |
| LEG-03 | P0/M | Fiscalité/taxes/factures | Mécanique TVA/recettes et justificatifs validée par expert compétent | Bloqué : fiscalité réelle |
| BIZ-01 | P1/M | Tarification pilote | Prix, devise, frais, support, acquisition et retour marché documentés | Partiel : 9 hypothèses, simulateur ; prix non approuvés |
| PAY-01 | P0/L | Checkout, refus, reçu, remboursements | Tests B2C/B2B et erreurs, traitement par fournisseur adapté | Bloqué : fournisseur et autorisation |
| DEL-01 | P0/L | Livraison numérique sécurisée | Paiement confirmé, accès autorisé, pas de ZIP public, récupération | Partiel : 15 scénarios fictifs ; livraison réelle bloquée |
| SUP-01 | P1/M | Support acheteur | Canal privé, FAQ et procédure de résolution | Partiel : procédures et aide ; canal privé non configuré |

### Lot L4 — améliorations uniquement si pilote concluant
| ID | Priorité / taille | Tâche | Critère de réussite | État |
|---|---|---|---|---|
| DATA-01 | P2/M | Tableau de pilotage commercial | Intérêts qualifiés, commandes réelles, coûts, qualité support | Partiel : grille de décision et économie ; aucune vente observée |
| UX-02 | P2/M | Améliorer onboarding guidé | Tests novices et preuve d'amélioration, sans surcharge | Partiel : guides et 18 cas ; novices non testés |
| PROD-07 | P2/L | Révisions des autres packs | Feedback utilisateur et corrections avant multiplication des produits | À faire après retours réels |

## D.4. Chemin critique et séquence recommandée
1. **Sans dépendance externe** : SOC-04, SOC-05, R-02, R-04, R-05, R-06, R-07, LIC-01.
2. **Avant test pack** : R-08, R-09, R-03 ; documenter les erreurs, ne pas promettre la commercialisation.
3. **Avant décision de vente** : R-10 et R-11 ; les entrevues ont pour finalité la validation du besoin, pas une collecte massive.
4. **Sous accord explicite du propriétaire** : MKT-01, MKT-02, LEG-01..03, BIZ-01, PAY-01, DEL-01 et SUP-01. Aucune étape ne doit déclencher un paiement ni relancer d'automatisation.
5. **Ensuite seulement** : W-01/A-01 et les autres produits, en réutilisant le socle commun.

## D.5. Portes de qualité (release gates)
| Porte | Contenu | Condition de passage |
|---|---|---|
| G0 Spécifié | User stories, entrées/sorties, critères et contraintes | Relecture ; aucune exigence contradictoire |
| G1 Développé | Fichiers présents sur branche dédiée, pas de secret | Build et revue source |
| G2 Testé | Node + Chromium, cas limites + contrôle humain | Contrôles pertinents PASS |
| G3 Publié (démo) | Fusion main, build Pages, URL et rendu vérifiés | SHA réel + HTTP + parcours |
| G4 Accepté (produit) | ZIP complet privé, droits, novices et documentation | 3 tests + licence + checklist |
| G5 Commercialisable | Hébergement compatible, identité, droit, prix, paiement et livraison | Feu vert explicite et tests bout en bout |

**G2/G3 ne signifient jamais G4/G5.** Le site peut fonctionner parfaitement sans qu'une banque soit achetable.

## D.6. Registre de décisions (ne pas prendre à la place du propriétaire)
| Référence | Choix | État |
|---|---|---|
| DEC-01 | Obscure Pop / jaune atténué / cinq cartes hover / menu 3 entrées | Validé historiquement |
| DEC-02 | Showroom 01 comme famille visuelle de pages | Validé historiquement |
| DEC-03 | Six banques initiales | Retenues |
| DEC-04 | Prix commercial définitif | **Non décidé** |
| DEC-05 | Marchand / plateforme de vente et localisation de la boutique | **Non décidé** |
| DEC-06 | Coordonnées contact/support et identité vendeur | **Non renseignées** |
| DEC-07 | Dépenses, quota Work/Codex, relance d'automatisations | **Non autorisés** |
| DEC-08 | Périmètre de mises à jour gratuites / licence d'utilisation des packs | **Non décidé** |

## D.7. Journal de changement
- 02/11/2026 v1.1 : exigences fonctionnelles A, produit B, architecture commerciale C, backlog D. Pas de changement du site dans ce lot de documentation.
- Référence technique conservée : PR #9 et SHA d1f86439.
- Prochaine réalisation prioritaire après ces spécifications : améliorer le français de l'outil Rédaction, finaliser la banque 01 et tester auprès d'indépendants.

- 01/12/2026 — R-02 : traitement des offres en texte libre et des champs uniquement ponctués, maintien du brouillon existant si la saisie est invalide, exemple explicite dans l'interface et tests de régression ajoutés. Proposition technique en PR ; statut G2/G3 à confirmer séparément. La PR privée de fabrication Rédaction #19 reste distincte ; ni G4 ni G5 acquis.

- 01/12/2026 — R-02/R-06/R-07 : PR #20 fusionnée (6873350c6935bd0e955a3970f283013a0963c58a), Node et QA Chromium passés sur le SHA de la PR. Nouveau lot : 3 cas publics, guide et checklist interactive, protection des brouillons édités, désactivation du formulaire sans JavaScript, exports et tests navigateur approfondis. L'interface gratuite couvre une partie de R-06/R-07 ; le guide et la checklist du ZIP premium demeurent à vérifier séparément. La branche de fabrication privée #19 documente un candidat V0.3 ; archive et droits non revérifiés dans ce sprint. G4/G5 non atteints.

- 01/12/2026 — R-04 à R-09 / LIC-01 : un candidat privé V0.4 a été reconstruit à partir des brouillons Drive V0.1 et V0.2 (ancienne archive V0.3 non récupérée). 29 fichiers (28 empreintes dans le manifeste), 12 modèles testés à sortie exacte, trois cas commentés, quatre PDF, atelier HTML et outil de recette interne. SHA-256 de l'archive privée : af29fd8267a652d65379c1fe75de7548bd8cbc21c96efa09f9bb98c35e5f0adc. Recette Chromium par HTML injecté : génération, export TXT, protection brouillon, rendu 320/390/768/1440, pas de requête HTTP(S). Navigation file:// bloquée dans l'environnement ; aucun test sur appareils physiques ni participant externe. La licence, le support et la conformité commerciale restent à valider. Aucun fichier premium ajouté au dépôt. R-03/G4/G5 non atteints.

- 01/12/2026 — SOC-03/R-01 : les liens de cas de la fiche Rédaction préchargent les trois exercices publics via fragments fixes. Le contrôle de publication compare désormais six fichiers et vérifie le parcours Rédaction public (bureau/mobile, checklist, brouillon et téléchargement). Statut des workflows à vérifier sur SHA exact avant déclaration G3.

- 01/12/2026 — W-01 : démonstrateur Cadrage Site V1 développé, plan Markdown et prototype monopage HTML autonome, trois cas, trois objectifs, trois thèmes, contrôle de saisies, aperçu isolé et tests. Voir annexe K. W-02 (10 gabarits + 3 cas premium), recette humaine et droits non acquis. CI et publication à confirmer sur SHA exact.

- 01/12/2026 — A-01 : Cartographe du flux V1, 3 cas, 45 combinaisons, contrôle humain, refus, délai, doublons, erreur et export documentaire. Historique fictif en mémoire et aucune action réelle. CI/production à vérifier sur SHA exact ; A-02, tests terrain et G4/G5 distincts. Voir annexe L.

- 01/12/2026 — V-01 : Brief Visuel V1, quatre formats, trois styles, trois cas, contraste et marges, SVG éditable/PNG/Markdown. Voir annexe M ; CI et production à vérifier, bibliothèque premium et validation humaine distinctes.

- 01/12/2026 — M-01 : Storyboard V1, trois cas, trois cibles, deux orientations, plans éditables, chronologie et alertes, export CSV/TXT/SRT. Voir annexe N ; CI/production et kit privé M-02 distincts.

- 02/12/2026 — Q-01 : Matrice de sources V1, trois dossiers fictifs, trois critères normalisés, deux à trois options, alertes et export CSV/Markdown. Données absentes indéterminées. Voir annexe O ; CI et production à confirmer, Q-02 distinct.

- 02/12/2026 — SOC-04/SOC-05 partiels : annexe P, accès direct gratuit sur les six cartes, guide commun et navigation résultat/paramètres par focus clavier. Tests 18 cas et recette publique étendue. Appareils physiques, audit d'accessibilité complet et G4/G5 restent ouverts.

- 02/12/2026 — DEL-01 préparatoire : annexe Q, page informative et laboratoire HTTP privé sur données fictives (15 scénarios). Aucun fournisseur, compte marchand, accès réel ni paiement. DEL-01/PAY-01 restent bloqués pour mise en service.

- 02/12/2026 — BIZ-01/R-11 préparatoires : annexe R, six inventaires candidats (62 modèles, 169 fichiers, 18 cas), formats, prérequis et exclusions ; prix et vente non décidés. Dossier économique privé distinct.

- 02/12/2026 — MKT-01/SUP-01 préparatoires : annexe S, remplacement du formulaire de contact à paramètres publics par une aide locale (36 cas). Canal privé, SAV et autorisation commerciale restent non configurés.

- 02/12/2026 — Annexe T : état des lignes du backlog actualisé sur la PR #31 vérifiée ; nouveau lot Yahya en recette, tests simulés uniquement. G4/G5 non atteints.
