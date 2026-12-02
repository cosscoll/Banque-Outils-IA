# Annexe S — Préparation pilote et support
02/12/2026 · MKT-01/SUP-01 préparatoires, aucun service commercial.

## Risque identifié et correction
L'ancien formulaire Contact transmettait titre et message dans une URL GitHub, même sans publication. Retrait du formulaire et de tout champ libre, y compris le fallback GET sans JS. Le lien technique public GitHub est fixe, distinct, sans paramètres et sans référent. Il ne constitue pas un canal privé. Aucun compte ou adresse fictive ajouté.

## Aide locale
Six outils × six difficultés : démarrage, génération, export, saisie perdue, interprétation, achat/accès. 36 réponses déterministes, uniquement des routes locales autorisées. Les achats renvoient à la page d'information non commerciale. Aucune saisie personnelle, stockage ou requête du module. Les liens de secours restent visibles sans JS. Ce module n'est pas Yahya et n'appelle pas un modèle.

## Recette
Node : 36 combinaisons, clés forgées et routes existantes, absence de formulaire. Chromium : 36 combinaisons sur 320/390/1440, focus, aucune requête pendant l'usage, absence de débordement ; liens de secours sans JS. Production : bureau/mobile et empreintes des fichiers. Les tests de non-régression du site restent actifs.

## Pilote privé
Préparer 18 observations, sans données personnelles, sur les six kits déjà inventoriés. Étudier l'utilité et le prix spontané avant de présenter les hypothèses, sans achat réel. Le dossier privé de pilotage distingue incidents critiques, majeurs, mineurs, assistance et critères de blocage. Aucun participant contacté et aucune observation réelle. Les délais de support proposés sont des objectifs internes à valider, pas des engagements clients.

## Décisions bloquantes
Identité du vendeur, canal privé, finalités et conservation des données, droits des fichiers, fiscalité, prix, plateforme et conditions d'achat doivent être validés avant G5. G4 nécessite les essais de débutants et les droits. Le laboratoire de livraison reste hors production. Ne jamais collecter de coordonnées de paiement ou ouvrir de transaction sur Pages.

Correction issue de la CI : Yahya injectait un formulaire global sur Contact. Retiré de cette page uniquement ; la navigation et Yahya sur les autres pages sont conservés. Le test vérifie l'absence de formulaire après exécution des scripts, pas seulement dans le HTML source.

Correction CI complémentaire : les deux feuilles historiques importaient des polices Google distantes. Contact utilise une base locale et les styles de navigation/commerciales existants, sans imports de polices. Le contrôle observe toute requête HTTP(S) dès le chargement, pas seulement après le formulaire. Les autres pages conservent leurs styles et Yahya.
