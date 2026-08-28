# Text Analyzer

*Cette page existe aussi [en anglais](https://gitlab.com/iglou.eu/vscode-text-analyzer/-/blob/main/README.md).*

Une extension VSCode/VSCodium qui compte le texte pendant que vous
l'écrivez, caractères, mots, phrases et paragraphes, et classe vos mots
par fréquence. Tout texte, dans la langue où vous l'écrivez.

![Le panneau de statistiques : un sélecteur de langue et un raccourci vers les réglages, une carte de synthèse portant le nombre de mots au-dessus des compteurs de caractères, de phrases et de paragraphes, puis la liste de fréquence des mots avec son filtre de mots grammaticaux](https://gitlab.com/iglou.eu/vscode-text-analyzer/-/raw/main/media/screenshot.png)

## Installation

Disponible sur [Open VSX](https://open-vsx.org/extension/iglou-eu/text-analyzer).
Dans VSCodium, ouvrez la vue des extensions et cherchez
`Text Analyzer`.

VSCode ne lit pas Open VSX. Téléchargez le `.vsix` depuis cette page,
puis lancez **Extensions : installer à partir d'un VSIX...** depuis la
palette de commandes.

## Pourquoi

Personne ne voit ses propres répétitions de l'intérieur d'un brouillon.
Un mot déjà employé quatre fois paraît tout à fait ordinaire à celui
qui vient de l'écrire, et tombe comme un tic sur celui qui lit. Cette
extension trie vos mots par usage, si bien que ce sur quoi votre œil
glisse se retrouve en tête d'une liste. Cliquez un mot et toutes ses
occurrences s'allument dans le texte, il n'y a plus qu'à aller les
corriger.

Les compteurs sont l'autre moitié : caractères, mots, phrases et
paragraphes, tenus à jour pendant que vous écrivez, pour le fichier
entier ou pour une sélection.

## Fonctionnalités

- Barre d'état (en bas à droite) : le nombre de mots du fichier
  courant, ou de votre sélection. L'infobulle porte le détail complet.
- Panneau de statistiques (barre d'activité) : caractères, caractères
  sans espaces, mots, phrases et paragraphes, plus la liste de
  fréquence des mots.
- Cliquez un mot de la liste pour surligner toutes ses occurrences dans
  l'éditeur. Cliquez-le de nouveau pour éteindre le surlignage.
- Une case masque les mots grammaticaux (`le`, `de`, `and`, `the`),
  c'est ce qui rend vos propres répétitions visibles.
- Sélectionner du texte bascule tous les compteurs sur la sélection,
  signalée comme telle.
- Un sélecteur de langue en haut du panneau change la langue d'analyse
  pour l'espace de travail courant, et un raccourci juste à côté ouvre
  les réglages quand vous en avez besoin.
- L'en-tête de métadonnées en tête de fichier est ignoré, pour qu'il
  ne gonfle jamais le nombre de mots.

## Ce que l'extension ne fait pas

Le texte est lu, compté, oublié. Aucun fichier écrit, aucun appel
réseau, rien ne quitte votre machine. Et l'extension constate sans
juger : pas de score de lisibilité, pas de niveau scolaire, aucune
suggestion de raccourcir vos phrases.

## Réglages

Les réglages vivent tous sous le préfixe `textAnalyzer.`, et chacun
peut être surchargé par projet depuis l'onglet **Espace de travail**
des réglages.

| Réglage | Défaut | Ce qu'il fait |
|---|---|---|
| `locale` | (langue de l'éditeur) | Langue dans laquelle le texte est analysé. Elle décide où les mots et les phrases sont coupés, et quelle liste de mots grammaticaux sert au filtre du panneau. Le sélecteur liste toutes les langues ISO 639-1, chacune nommée dans sa propre langue, et sa copie dans le panneau surcharge le réglage pour l'espace de travail courant. Une étiquette hors liste, comme la variante régionale `en-GB`, fonctionne malgré tout si elle est écrite directement dans `settings.json` |
| `statusBarLanguages` | markdown, plaintext | Identifiants de langage analysés en continu, avec leur nombre de mots dans la barre d'état. Les autres fichiers ne sont analysés que lorsque le panneau est ouvert, pour que le comptage ne coûte jamais rien là où vous n'écrivez pas |
| `skipFrontMatter` | activé | Ignorer l'en-tête de métadonnées au lieu de le compter comme de la prose |
| `fontSize` | 13 px | Taille de police de base du panneau, dont dérive le reste de son texte. `0` suit la taille de police de l'éditeur |

Le filtre de mots grammaticaux est livré avec une liste française et
une liste anglaise. Dans toute autre langue, la case le dit et ne
filtre rien, plutôt que de filtrer de travers.

## Comment le comptage fonctionne

Les frontières de mots et de phrases viennent du segmenteur Unicode de
la plateforme (`Intl.Segmenter`, les mêmes règles ICU qu'utilise le
reste de votre système), pas d'un découpage sur les espaces. C'est ce
qui garde les chiffres justes d'une langue à l'autre, là où un mot ou
une phrase ne se termine pas partout de la même façon, et c'est
pourquoi l'extension n'embarque aucune dépendance. La langue d'analyse
n'est jamais devinée d'après le texte : elle vient de votre réglage si
vous en posez un, de la langue de l'éditeur sinon.

Pour le reste, chaque définition ci-dessous a été une décision, et
chacune se voit dans les chiffres, elles méritent donc d'être dites.

**Les mots** viennent du segmenteur Unicode, avec deux écarts. Un
composé à trait d'union compte pour un mot (`rendez-vous` en fait un,
pas deux). Et en français, l'élision est repliée sur le mot qu'elle
porte, si bien que `l'été` et `été` partagent une seule entrée dans la
liste de fréquence, tandis qu'`aujourd'hui`, `quelqu'un` et
`presqu'île` restent entiers. Les contractions anglaises ne sont jamais
coupées.

**Les phrases** se terminent sur `.`, `?` et `!`, selon ICU. Un retour
à la ligne à l'intérieur d'un paragraphe ne termine pas une phrase, si
bien qu'une prose coupée à 80 colonnes n'est pas comptée à raison d'une
phrase par ligne. La limite connue, ce sont les abréviations :
`M. Dupont` se lit comme une fin de phrase.

**Les paragraphes** sont les blocs séparés par une ligne vide. Une
ligne d'espaces vaut ligne vide. En Markdown, cela signifie qu'un
titre, une liste ou une citation comptent chacun pour un paragraphe.

**Les caractères** sont comptés en points de code, si bien qu'une
lettre accentuée compte pour un et non pour deux. Un emoji composé de
plusieurs points de code, une famille ou un drapeau, compte encore pour
le nombre dont il est fait.

**Le Markdown est compté tel qu'écrit.** Les titres, les marqueurs
d'emphase, les URL des liens et les blocs de code sont tous de la prose
pour le compteur. Seul l'en-tête de métadonnées est ignoré.

**La liste de fréquence** est plafonnée aux 500 mots les plus employés,
et le panneau le dit quand il y en a davantage. Les mots vus une seule
fois ne disent rien de la répétition, qui est la raison d'être de la
liste.

**L'en-tête de métadonnées** est le bloc `---` (YAML) ou `+++` (TOML)
tout en haut d'un fichier. Un bloc jamais refermé est laissé tel quel,
parce qu'un `---` seul sur la première ligne d'un fichier Markdown est
une ligne horizontale. Une sélection est toujours comptée exactement
telle qu'elle est sélectionnée, en-tête compris.

## Compatibilité

Fonctionne aussi bien sur VSCode que sur VSCodium, sans aucune
dépendance propriétaire. Vise `engines.vscode >= 1.93`.

## Développement

Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour les conventions,
l'installation de l'environnement et les commandes de test, en anglais
comme le reste du dépôt. Les assistants IA doivent lire
[AGENTS.md](AGENTS.md) en premier.

## Licence

Domaine public via l'[Unlicense](LICENSE). Le choix est éthique, pas
pratique : tout ce code a été produit avec des outils d'IA dont les
corpus d'entraînement ont moissonné du travail humain non rémunéré.
Verser le résultat au domaine public le rend aux communs où ces corpus
ont puisé. Il est demandé aux contributeurs la même renonciation, voir
[PATENTS](PATENTS).
