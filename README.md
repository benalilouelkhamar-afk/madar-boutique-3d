# MADAR° — Boutique 3D (démo)

Boutique en ligne où l'on se promène dans un showroom en 3D (Three.js) : on clique sur un article, il vient au premier plan, on le fait tourner, on choisit taille et couleur, et on l'ajoute au panier. Commande avec paiement à la livraison + confirmation WhatsApp.

## Pages
- `index.html` — boutique 3D (vues : ensemble, chaussures, vêtements, accessoires)
- `collection.html` — vue classique en grille
- `produit.html?id=…` — fiche produit avec visionneuse 3D
- `commande.html` — formulaire COD + récapitulatif WhatsApp
- `apropos.html`, `contact.html`, `404.html`

## Personnaliser pour un client
- `src/data.js` : nom, ville, **numéro WhatsApp** (`SHOP.whatsapp`, actuellement fictif), produits, prix, tailles, couleurs.
- Les vêtements sont générés en 3D dans `src/garments.js` (la couleur suit `hex`).
- Les vignettes sont rendues depuis la 3D : `npm run dev` puis `node scripts/thumbs.mjs`.

## Dev
```
npm install
npm run dev
npm run build
```

Modèle 3D chaussure : « Materials Variants Shoe » © Shopify, CC BY 4.0 (Khronos glTF Sample Assets).
