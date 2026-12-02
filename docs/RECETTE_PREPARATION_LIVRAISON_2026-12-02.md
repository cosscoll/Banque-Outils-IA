# Annexe Q — Préparation de la livraison (hors commerce)
02/12/2026 · DEL-01 préparatoire uniquement.

## Périmètre
Une page d'information publique, liée depuis Produit, explique la livraison envisagée et les erreurs courantes. Elle ne contient ni checkout, ni identifiants, ni formulaire, ni lien premium, ni promesse de disponibilité. Le laboratoire de contrôle d'accès est livré séparément dans une archive privée de travail ; aucun fichier de produit, secret, compte ou fournisseur de paiement n'y est inclus.

## Contrat cible à confirmer avec la plateforme
- Confirmation serveur authentifiée, jamais une simple redirection.
- Droit attaché à une commande et un produit ; vérifier l'identité, les statuts, le montant et la devise attendus dans l'intégration réelle.
- Déduplication atomique des événements ; refus, remboursement et litige traités selon règles contractuelles.
- Stockage privé et autorisation avant accès ; URL/jeton temporaire, révocation des accès futurs ; ne peut retirer les copies déjà téléchargées.
- Récupération contrôlée après interruption ou expiration, support privé, reçu, notices et licence.

## Laboratoire local (non déployable tel quel)
15 scénarios HTTP Node réussis sur boucle locale avec deux identités fictives, six fichiers texte fabriqués et secret HMAC éphémère. Vérifie absence de commande, signature et fraîcheur, doublons, conflit commande, isolation, expiration, réémission, concurrence dans un processus, remboursement, refus, événements tardifs, absence de route statique, validation et limite du corps. Les sessions sont créées par le banc de tests, non un système d'authentification client. État uniquement en mémoire, perdu au redémarrage. Pas de paiement ou fournisseur réel, persistance, TLS de production, montant/devise, validation juridique, stockage durable ou reprise après panne. Le choix du fournisseur et de l'architecture réelle appartient au propriétaire.

## Conditions restantes
DEL-01/PAY-01 non validés : ne pas ouvrir de compte, faire de paiement (même test fournisseur), déployer le laboratoire, créer de lien réel ni publier les ZIP. G4/G5 restent ouverts. Avant commercialisation, exécuter des tests de bout en bout avec fournisseur choisi, montant/devise et identité vérifiés côté serveur, persistance transactionnelle, audit, limites anti-abus, reprise, stockage privé, droits, support et décision explicite. La page publique reste informative.
