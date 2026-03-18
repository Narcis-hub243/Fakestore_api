# Mini Dashboard (FakeStore)

Un petit projet de dashboard en HTML/CSS/JS utilisant l'API [Fake Store](https://fakestoreapi.com) pour afficher et gérer des produits.

## 🚀 Fonctionnalités

- Affichage des produits depuis l'API Fake Store
- Recherche par nom et filtre par catégorie
- Détails produit dans un modal
- Ajout au panier (stocké en localStorage)
- Section Admin (pour les utilisateurs *admin*) avec :
  - Liste des utilisateurs + suppression
  - Liste des produits + suppression
- Page de login (authentification via Fake Store API)

## 🧪 Prérequis

- Un navigateur moderne (Chrome, Edge, Firefox)

## ▶️ Lancer le projet

1. Ouvrir `login.html` dans votre navigateur.
2. Se connecter avec un utilisateur Fake Store :
   - **username** : `mor_2314`
   - **password** : `83r5^_`
3. Vous serez redirigé vers le dashboard.

## 🧩 Structure du projet

- `index.html` : dashboard principal
- `login.html` : page de connexion
- `css/style.css` : styles du dashboard
- `css/login.css` : styles du formulaire de connexion
- `js/script.js` : logique JavaScript (fetch API / UI)

## ⚙️ Notes

- Le user `mor_2314` est traité comme admin dans le script.
- Les modifications (panier, ajout produit) sont stockées localement dans `localStorage`.

---

Si tu veux ajouter un vrai serveur ou une API backend, je peux t’épauler pour mettre en place un mini serveur Node/Express ou Firebase.