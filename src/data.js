// Configuration de la boutique — à personnaliser pour chaque client
export const SHOP = {
  name: 'MADAR',
  tagline: 'Concept store 3D · Casablanca',
  city: 'Casablanca',
  address: 'Bd. Anfa, Casablanca',
  whatsapp: '212600000000', // ⚠️ remplacer par le numéro WhatsApp du client (format international, sans +)
  instagram: 'madar.store',
  email: 'contact@madar.ma',
  hours: 'Lun – Sam · 10h – 21h',
  shipping: 'Livraison partout au Maroc en 24–72h · Paiement à la livraison',
  freeShipping: 600,
  shippingFee: 35,
};

// type: shoe | hoodie | knit | tee | overshirt | jacket | tote
export const PRODUCTS = [
  {
    id: 'runner-01', type: 'shoe', cat: 'Chaussures',
    name: 'Runner 01', price: 790,
    short: 'Sneaker basse en cuir et mesh, semelle légère.',
    desc: 'Notre sneaker signature : tige en cuir pleine fleur et mesh respirant, semelle EVA ultra-légère et première de propreté amovible. Pensée pour marcher toute la journée en ville.',
    sizes: ['39', '40', '41', '42', '43', '44', '45'],
    colors: [
      { name: 'Noir & rouge', variant: 'street', hex: '#222222' },
      { name: 'Bleu océan', variant: 'midnight', hex: '#1f86c2' },
      { name: 'Rose sable', variant: 'beach', hex: '#e7b9b3' },
    ],
    badge: 'Best-seller',
  },
  {
    id: 'hoodie-atlas', type: 'hoodie', cat: 'Vêtements',
    name: 'Hoodie Atlas', price: 450,
    short: 'Molleton épais 420 g, coupe oversize.',
    desc: 'Hoodie en molleton brossé 420 g/m², 100 % coton peigné. Capuche doublée, poche kangourou et bords-côtes renforcés. Coupe oversize, taille normalement.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Rose poudré', hex: '#d98fa6' },
      { name: 'Rouge', hex: '#b8323c' },
      { name: 'Marine', hex: '#1f2a44' },
      { name: 'Sable', hex: '#cdb99a' },
    ],
    badge: 'Nouveau',
  },
  {
    id: 'pull-creme', type: 'knit', cat: 'Vêtements',
    name: 'Pull Torsadé', price: 520,
    short: 'Maille torsadée douce, laine mélangée.',
    desc: 'Pull en maille torsadée, mélange laine et coton pour la douceur sans grattage. Col rond côtelé, épaules légèrement tombantes. Parfait pour les soirées d’hiver.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Crème', hex: '#efe3cf' },
      { name: 'Rose', hex: '#e8a7c0' },
      { name: 'Moka', hex: '#6b4a3a' },
    ],
  },
  {
    id: 'tee-lourd', type: 'tee', cat: 'Vêtements',
    name: 'T-shirt Lourd', price: 220,
    short: 'Jersey 240 g, col épais, coupe boxy.',
    desc: 'T-shirt en jersey épais 240 g/m², coton bio. Col côtelé qui garde sa forme, coupe boxy et manches tombantes. L’essentiel du quotidien.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Blanc cassé', hex: '#f2efe8' },
      { name: 'Noir', hex: '#1c1c1e' },
      { name: 'Olive', hex: '#5d6343' },
    ],
  },
  {
    id: 'surchemise', type: 'overshirt', cat: 'Vêtements',
    name: 'Surchemise Velours', price: 590,
    short: 'Velours côtelé, boutons nacrés.',
    desc: 'Surchemise en velours côtelé fin, à porter ouverte sur un tee ou fermée comme une chemise. Deux poches poitrine, boutons nacrés, coupe droite.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Camel', hex: '#a8743f' },
      { name: 'Chocolat', hex: '#4a3022' },
    ],
  },
  {
    id: 'veste-zip', type: 'jacket', cat: 'Vêtements',
    name: 'Veste Zippée', price: 690,
    short: 'Nylon technique, déperlant.',
    desc: 'Veste légère en nylon technique déperlant, doublure mesh. Col montant, zip métal et poches zippées. Se plie dans sa propre poche.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Noir', hex: '#18191b' },
      { name: 'Kaki', hex: '#4c5238' },
    ],
  },
  {
    id: 'tote', type: 'tote', cat: 'Accessoires',
    name: 'Tote Toile', price: 180,
    short: 'Toile de coton épaisse, grand format.',
    desc: 'Grand tote en toile de coton 12 oz, anses longues pour le porter à l’épaule, poche intérieure. Assez grand pour un ordinateur 15".',
    sizes: ['Unique'],
    colors: [
      { name: 'Écru', hex: '#e6dcc6' },
      { name: 'Noir', hex: '#222' },
    ],
  },
];

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const fmt = (n) => n.toLocaleString('fr-MA') + ' DH';
