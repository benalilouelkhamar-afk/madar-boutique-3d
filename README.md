# MADAR° — Showroom en ligne (démo)

Boutique en ligne en forme de showroom photo : trois espaces réels (portant, sneakers, sacs), chaque article visible sur la photo est cliquable ; il vient au premier plan avec un effet de profondeur, on choisit taille et couleur et on l'ajoute au panier. Version 3D (Three.js) conservée sur la branche `v1-3d`. Commande avec paiement à la livraison + confirmation WhatsApp.

## Pages
- `index.html` — showroom (vêtements, sneakers, sacs)
- `collection.html` — vue classique en grille
- `produit.html?id=…` — fiche produit
- `commande.html` — formulaire COD + récapitulatif WhatsApp
- `apropos.html`, `contact.html`, `404.html`

## Personnaliser pour un client
- `src/data.js` : nom, ville, **numéro WhatsApp** (`SHOP.whatsapp`, actuellement fictif), produits, prix, tailles, couleurs.
- `src/scenes.js` : photos du showroom. Chaque couleur d'un produit pointe vers une scène et un cadrage `crop: [x, y, largeur, hauteur]` en % de la photo. Pour un client, remplacez par ses propres photos de boutique.

## Dev
```
npm install
npm run dev
npm run build
```

Photos : Unsplash (licence Unsplash).
