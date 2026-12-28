# Apprendre Playwright : entraînement pour débutante

Dec 28, 2026 · @tounette

En six séances et un mini-projet, tu sauras écrire, lancer et déboguer des tests web avec Playwright. Prévois environ 45 minutes par séance et 1 h 30 pour le projet.

Playwright pilote un vrai navigateur à ta place : il ouvre une page, clique, remplit des champs, puis vérifie le résultat. Tous les exercices utilisent la même application de démonstration, une liste de tâches : [demo.playwright.dev/todomvc](https://demo.playwright.dev/todomvc/).

## Ton parcours

- [x] Installation
- [ ] Séance 1 : ton premier test
- [ ] Séance 2 : trouver le bon élément
- [ ] Séance 3 : vérifier le résultat
- [ ] Séance 4 : organiser ses tests
- [ ] Séance 5 : déboguer
- [ ] Séance 6 : générer du code avec codegen
- [ ] Mini-projet

Pour chaque exercice, cherche au moins 10 minutes avant d’ouvrir le corrigé. Retape le code au lieu de le copier : les erreurs de frappe font partie de l’apprentissage.

## Installation

1. Installe [Node.js](https://nodejs.org) en version LTS et [VS Code](https://code.visualstudio.com). La [documentation de Playwright](https://playwright.dev/docs/intro) demande Node.js 22, 24 ou 26.
2. Crée un dossier vide `apprendre-playwright`, ouvre-le dans VS Code, puis ouvre un terminal (menu Terminal > Nouveau terminal).
3. Lance la commande ci-dessous. Garde TypeScript et le dossier `tests`, réponds non à GitHub Actions et oui à l’installation des navigateurs.
4. Lance les tests d’exemple.

```bash
npm init playwright@latest
npx playwright test
```

C’est réussi si le terminal affiche `6 passed` : 2 tests d’exemple, lancés sur 3 navigateurs.

### Trois notions de code à connaître

- `const champ = ...` donne un nom à quelque chose pour le réutiliser.
- `await` veut dire « attends que ce soit fini avant de continuer ». Presque toutes les lignes Playwright en ont besoin.
- `async ({ page }) => { ... }` contient les étapes du test. `page` est l’onglet du navigateur, neuf à chaque test.

## Séance 1 : ton premier test

Un test suit toujours trois temps : ouvrir la page, agir, vérifier. Crée `tests/seance1.spec.ts` et tape ceci :

```ts
import { test, expect } from '@playwright/test';

test('ajouter une tâche', async ({ page }) => {
  // 1. Ouvrir
  await page.goto('https://demo.playwright.dev/todomvc/');

  // 2. Agir
  await page.getByPlaceholder('What needs to be done?').fill('Acheter du pain');
  await page.getByPlaceholder('What needs to be done?').press('Enter');

  // 3. Vérifier
  await expect(page.getByTestId('todo-title')).toHaveText('Acheter du pain');
});
```

Lance-le de deux façons. La première est rapide ; la seconde ouvre une interface où tu revois chaque étape.

```bash
npx playwright test seance1 --project=chromium
npx playwright test --ui
```

**Exercice 1.1.** Remplace le texte attendu par `Acheter du lait` et relance. Repère `Expected` et `Received` dans l’erreur, puis corrige.

**Exercice 1.2.** Dans le même fichier, écris un second test : le titre de l’onglet contient « TodoMVC » et le titre « todos » est visible. Indices : `toHaveTitle(/TodoMVC/)`, `getByRole('heading', { name: 'todos' })`, `toBeVisible()`.

## Séance 2 : trouver le bon élément

Un *locator* désigne un élément de la page. Choisis celui qui ressemble le plus à ce que voit une personne :

| Priorité | Locator | Quand l’utiliser |
| --- | --- | --- |
| 1 | `getByRole('button', { name: 'Valider' })` | Boutons, liens, titres, cases à cocher |
| 2 | `getByLabel('E-mail')` | Champs de formulaire avec une étiquette |
| 3 | `getByPlaceholder('Rechercher')` | Champs avec seulement un texte indicatif |
| 4 | `getByText('Bienvenue')` | Textes simples |
| 5 | `getByTestId('todo-item')` | Quand l’équipe a posé un attribut `data-testid` |

Si plusieurs éléments correspondent, une action comme un clic échoue. Il faut alors préciser avec `filter` :

```ts
const pain = page.getByTestId('todo-item').filter({ hasText: 'Acheter du pain' });
await pain.getByRole('checkbox').check();
```

**Exercice 2.1.** Sans rien exécuter, écris le locator de ces éléments : le lien « Completed », le bouton « Clear completed », le champ de saisie.

**Exercice 2.2.** Ajoute « Acheter du pain » et « Appeler Léa ». Coche seulement « Appeler Léa ». Vérifie que sa case est cochée et que l’autre ne l’est pas. Indices : `toBeChecked()`, `not.toBeChecked()`.

## Séance 3 : vérifier le résultat

Un test sans vérification ne prouve presque rien. `await expect(...)` réessaie pendant 5 secondes par défaut : inutile d’ajouter des pauses.

| Vérification | Ce qu’elle contrôle |
| --- | --- |
| `toBeVisible()` / `toBeHidden()` | L’élément est affiché / absent ou caché |
| `toHaveText('...')` | Le texte complet |
| `toContainText('...')` | Une partie du texte |
| `toHaveText(['A', 'B'])` | Une liste entière, dans l’ordre |
| `toHaveCount(3)` | Le nombre d’éléments |
| `toBeChecked()` | Une case cochée |
| `toHaveURL(/completed/)` | L’adresse de la page |

**Exercice 3.1.** Ajoute « Pain », « Lait » et « Café ». Vérifie qu’il y a 3 tâches et que le compteur (`getByTestId('todo-count')`) affiche `3 items left`.

**Exercice 3.2.** Dans le même test, coche « Lait » et vérifie que le compteur passe à `2 items left`.

**Exercice 3.3.** Clique sur « Completed ». Vérifie que l’adresse a changé et que seul « Lait » est affiché.

## Séance 4 : organiser ses tests

Quand tu recopies les mêmes lignes, sors-les du test. Deux outils suffisent pour commencer :

- `test.beforeEach` s’exécute avant chaque test, par exemple pour ouvrir la page.
- Une fonction regroupe une action répétée, par exemple ajouter une tâche.

```ts
import { test, expect, type Page } from '@playwright/test';

async function ajouterTache(page: Page, texte: string) {
  const champ = page.getByPlaceholder('What needs to be done?');
  await champ.fill(texte);
  await champ.press('Enter');
}

test.describe('Liste de tâches', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
  });

  // tes tests ici
});
```

Chaque test repart d’une page vierge. Il doit pouvoir tourner seul, sans dépendre d’un autre.

**Exercice 4.1.** Complète `beforeEach` pour ajouter « Pain » et « Lait » avant chaque test.

**Exercice 4.2.** Écris un test qui vérifie que les deux tâches sont affichées dans l’ordre.

**Exercice 4.3.** Écris un test qui coche « Pain », clique sur « Clear completed » et vérifie qu’il ne reste que « Lait ».

## Séance 5 : déboguer

Lis d’abord le message d’erreur en entier : il indique la ligne, l’attendu et le reçu. Si cela ne suffit pas, utilise ces outils :

| Besoin | Commande |
| --- | --- |
| Avancer pas à pas | `npx playwright test seance5 --project=chromium --debug` |
| Voir le navigateur | `npx playwright test --headed` |
| Revoir chaque étape | `npx playwright test --ui` |
| Ouvrir le dernier rapport | `npx playwright show-report` |

**Exercice 5.1.** Ces trois tests échouent. Copie ce fichier dans `tests/seance5.spec.ts`, puis trouve et corrige chaque erreur. Ici, tu peux copier-coller.

```ts
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc/');
  const champ = page.getByPlaceholder('What needs to be done?');
  await champ.fill('Pain');
  await champ.press('Enter');
  await champ.fill('Lait');
  await champ.press('Enter');
});

test('A : cocher Pain', async ({ page }) => {
  await page.getByTestId('todo-item').getByRole('checkbox').check();
  await expect(page.getByTestId('todo-count')).toHaveText('1 item left');
});

test('B : compteur', async ({ page }) => {
  await expect(page.getByTestId('todo-count')).toHaveText('2 item left');
});

test('C : nombre de tâches', async ({ page }) => {
  expect(page.getByTestId('todo-item')).toHaveCount(5);
});
```

Le test C contient deux erreurs.

## Séance 6 : générer du code avec codegen

Codegen enregistre tes clics et écrit le test à ta place. C’est un bon brouillon, rarement un test fini.

```bash
npx playwright codegen https://demo.playwright.dev/todomvc/
```

**Exercice 6.1.** Enregistre ce scénario : ajouter deux tâches, en cocher une, cliquer sur « Active ». Colle le code dans `tests/seance6.spec.ts`.

**Exercice 6.2.** Améliore ce brouillon avec cette liste :

- [ ] Le nom du test dit ce qui est vérifié
- [ ] Les clics inutiles ont disparu
- [ ] Les locators sont lisibles
- [ ] Il y a au moins une vérification `await expect(...)`
- [ ] Le test passe trois fois de suite : `npx playwright test seance6 --repeat-each=3`

## Mini-projet : tester toute l’application

Écris `tests/projet.spec.ts` avec un test par règle ci-dessous. Avant chaque test, la liste contient « Pain », « Lait » et « Café ».

1. Après un ajout, le champ de saisie est vide.
2. Une tâche composée seulement d’espaces n’est pas ajoutée.
3. Un double-clic sur une tâche permet de la modifier.
4. Le filtre « Active » masque les tâches terminées.
5. Le bouton « Clear completed » est caché tant que rien n’est coché.
6. Les tâches sont toujours là après un rechargement de la page.

Indices : `toBeEmpty()`, `dblclick()`, `nth(1)` pour le deuxième élément, `getByRole('textbox', { name: 'Edit' })`, `page.reload()`.

Ton projet est réussi quand :

- [ ] Les 6 tests passent sur les 3 navigateurs avec `npx playwright test projet`
- [ ] Aucun test ne dépend d’un autre
- [ ] Aucune pause `waitForTimeout` n’est utilisée
- [ ] Une autre personne comprend chaque test en lisant son nom

## Corrigés

Ton code peut être différent et juste. Compare surtout les locators et les vérifications.

### Séance 1

```ts
test('la page a le bon titre', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc/');
  await expect(page).toHaveTitle(/TodoMVC/);
  await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
});
```

### Séance 2

Exercice 2.1 :

```ts
page.getByRole('link', { name: 'Completed' })
page.getByRole('button', { name: 'Clear completed' })
page.getByPlaceholder('What needs to be done?')
```

Exercice 2.2 :

```ts
import { test, expect } from '@playwright/test';

test('cocher une seule tâche', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc/');
  const champ = page.getByPlaceholder('What needs to be done?');
  await champ.fill('Acheter du pain');
  await champ.press('Enter');
  await champ.fill('Appeler Léa');
  await champ.press('Enter');

  const lea = page.getByTestId('todo-item').filter({ hasText: 'Appeler Léa' });
  await lea.getByRole('checkbox').check();
  await expect(lea.getByRole('checkbox')).toBeChecked();

  const pain = page.getByTestId('todo-item').filter({ hasText: 'Acheter du pain' });
  await expect(pain.getByRole('checkbox')).not.toBeChecked();
});
```

### Séance 3

La boucle `for` évite de répéter l’ajout trois fois. Écrire les six lignes à la main est aussi correct.

```ts
import { test, expect } from '@playwright/test';

test('le compteur et les filtres', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc/');
  const champ = page.getByPlaceholder('What needs to be done?');
  for (const tache of ['Pain', 'Lait', 'Café']) {
    await champ.fill(tache);
    await champ.press('Enter');
  }

  // 3.1
  const taches = page.getByTestId('todo-item');
  await expect(taches).toHaveCount(3);
  await expect(page.getByTestId('todo-count')).toHaveText('3 items left');

  // 3.2
  await taches.filter({ hasText: 'Lait' }).getByRole('checkbox').check();
  await expect(page.getByTestId('todo-count')).toHaveText('2 items left');

  // 3.3
  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(page).toHaveURL(/completed/);
  await expect(page.getByTestId('todo-title')).toHaveText(['Lait']);
});
```

### Séance 4

Garde l’import et la fonction `ajouterTache` de la leçon, puis remplace le bloc `describe` :

```ts
test.describe('Liste de tâches', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
    await ajouterTache(page, 'Pain');
    await ajouterTache(page, 'Lait');
  });

  test('affiche les tâches dans l’ordre', async ({ page }) => {
    await expect(page.getByTestId('todo-title')).toHaveText(['Pain', 'Lait']);
  });

  test('supprime les tâches terminées', async ({ page }) => {
    await page.getByTestId('todo-item').filter({ hasText: 'Pain' })
      .getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Clear completed' }).click();
    await expect(page.getByTestId('todo-title')).toHaveText(['Lait']);
  });
});
```

### Séance 5

- **Test A** : le locator trouve deux cases (`strict mode violation`). Il faut filtrer sur « Pain ».
- **Test B** : le texte attendu est faux. Avec deux tâches, l’application écrit `items` au pluriel.
- **Test C** : il manque `await`, donc le test se termine avant la vérification (`Test ended`). Le nombre attendu est aussi faux : 2, pas 5.

```ts
// A
await page.getByTestId('todo-item').filter({ hasText: 'Pain' })
  .getByRole('checkbox').check();

// B
await expect(page.getByTestId('todo-count')).toHaveText('2 items left');

// C
await expect(page.getByTestId('todo-item')).toHaveCount(2);
```

### Séance 6

Le résultat dépend de ton enregistrement. Une bonne vérification finale : après le clic sur « Active », seule la tâche non cochée est affichée.

### Mini-projet

```ts
import { test, expect, type Page } from '@playwright/test';

async function ajouterTache(page: Page, texte: string) {
  const champ = page.getByPlaceholder('What needs to be done?');
  await champ.fill(texte);
  await champ.press('Enter');
}

test.describe('Mini-projet TodoMVC', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc/');
    await ajouterTache(page, 'Pain');
    await ajouterTache(page, 'Lait');
    await ajouterTache(page, 'Café');
  });

  test('1. le champ se vide après un ajout', async ({ page }) => {
    await expect(page.getByPlaceholder('What needs to be done?')).toBeEmpty();
  });

  test('2. une tâche vide n’est pas ajoutée', async ({ page }) => {
    await ajouterTache(page, '   ');
    await expect(page.getByTestId('todo-item')).toHaveCount(3);
  });

  test('3. modifier une tâche', async ({ page }) => {
    const deuxieme = page.getByTestId('todo-item').nth(1);
    await deuxieme.getByTestId('todo-title').dblclick();
    await deuxieme.getByRole('textbox', { name: 'Edit' }).fill('Lait d’avoine');
    await deuxieme.getByRole('textbox', { name: 'Edit' }).press('Enter');
    await expect(page.getByTestId('todo-title')).toHaveText(['Pain', 'Lait d’avoine', 'Café']);
  });

  test('4. le filtre Active masque les tâches terminées', async ({ page }) => {
    await page.getByTestId('todo-item').filter({ hasText: 'Pain' })
      .getByRole('checkbox').check();
    await page.getByRole('link', { name: 'Active' }).click();
    await expect(page.getByTestId('todo-title')).toHaveText(['Lait', 'Café']);
  });

  test('5. le bouton de nettoyage est caché au départ', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Clear completed' })).toBeHidden();
  });

  test('6. les tâches restent après un rechargement', async ({ page }) => {
    await page.reload();
    await expect(page.getByTestId('todo-title')).toHaveText(['Pain', 'Lait', 'Café']);
  });
});
```

## Erreurs fréquentes

| Ce que tu vois | Cause probable | Solution |
| --- | --- | --- |
| `strict mode violation` | Le locator trouve plusieurs éléments | Préciser avec `name`, `filter` ou `nth` |
| `Test timeout of 30000ms exceeded` | L’élément n’existe pas ou reste caché | Vérifier le locator avec `--ui` |
| `Test ended` | Un `await` manque | Ajouter `await` devant l’action ou `expect` |
| `Executable doesn't exist` | Les navigateurs ne sont pas installés | `npx playwright install` |
| `No tests found` | Mauvais nom de fichier | Le fichier doit finir par `.spec.ts` et être dans `tests` |

## Pour continuer

La [documentation officielle](https://playwright.dev/docs/intro), en anglais, est la meilleure suite. Après ce parcours, cherche-y dans cet ordre : « Page object models », « Authentication », « Mock APIs », puis « CI ».

