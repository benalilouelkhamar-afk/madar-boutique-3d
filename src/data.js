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

// type: shoe (modèle 3D) | photo (photo réelle détourée, affichée en 3D dans la boutique)
// kind (photo) : hang (portant) | sneaker | bag — w = largeur réelle en mètres, ar = hauteur/largeur de l'image
const PH = (name, hex, img, ar) => ({ name, hex, img: `img/cut/${img}.webp`, ar });
const HOODIE = (name, hex, img) => PH(name, hex, img, 1.741);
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
    id: 'hoodie-essentiel', type: 'photo', kind: 'hang', w: 0.56, cat: 'Vêtements',
    name: 'Hoodie Essentiel', price: 390,
    short: 'Molleton brossé 380 g, capuche doublée.',
    desc: 'Hoodie en molleton brossé 380 g/m², 80 % coton. Capuche doublée avec cordons, poche kangourou et bords-côtes. Coupe droite, taille normalement.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      HOODIE('Blanc', '#f4f3f1', 'hoodie-blanc'),
      HOODIE('Sable', '#c9b08e', 'hoodie-sable'),
      HOODIE('Gris chiné', '#9a9a98', 'hoodie-gris'),
      HOODIE('Sauge', '#9aa58a', 'hoodie-sauge'),
      HOODIE('Rose poudré', '#d7a2ac', 'hoodie-rose'),
    ],
    badge: 'Nouveau',
  },
  {
    id: 'tees-pack', type: 'photo', kind: 'hang', w: 0.27, cat: 'Vêtements',
    name: 'Pack 4 T-shirts', price: 490,
    short: 'Noir, blanc, marine et sable. Jersey 200 g.',
    desc: 'Quatre t-shirts en jersey de coton 200 g/m² : noir, blanc, marine et sable. Col rond côtelé, coupe droite. L’essentiel de la garde-robe en un seul pack.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [PH('Noir · Blanc · Marine · Sable', '#1f2a44', 'tees-pack', 3.704)],
  },
  {
    id: 'sneaker-cloud', type: 'photo', kind: 'sneaker', w: 0.32, cat: 'Chaussures',
    name: 'Sneaker Cloud', price: 690,
    short: 'Semelle épaisse, tige mesh et cuir.',
    desc: 'Sneaker à semelle épaisse et amortie, tige en mesh et empiècements en cuir synthétique. Confort toute la journée et silhouette bien actuelle.',
    sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44'],
    colors: [PH('Crème', '#efe4d6', 'sn-chunky', 0.601), PH('Chrome', '#b9b4ae', 'sn-silver', 0.576)],
    badge: 'Tendance',
  },
  {
    id: 'sneaker-city', type: 'photo', kind: 'sneaker', w: 0.29, cat: 'Chaussures',
    name: 'Sneaker City', price: 560,
    short: 'Cuir lisse, semelle crantée légère.',
    desc: 'Sneaker en cuir lisse avec liseré contrasté, semelle crantée légère. Facile à porter, du jean au pantalon à pinces.',
    sizes: ['38', '39', '40', '41', '42', '43', '44', '45'],
    colors: [PH('Crème', '#ead9c6', 'sn-cuir', 0.815)],
  },
  {
    id: 'sneaker-scratch', type: 'photo', kind: 'sneaker', w: 0.17, cat: 'Chaussures',
    name: 'Platform Scratch', price: 520,
    short: 'Double scratch, semelle plateforme.',
    desc: 'Sneaker plateforme à double fermeture scratch, cuir synthétique doux et semelle épaisse. Se met et s’enlève en une seconde.',
    sizes: ['36', '37', '38', '39', '40', '41'],
    colors: [PH('Crème', '#efe2d2', 'sn-velcro', 1.624)],
  },
  {
    id: 'cabas-suede', type: 'photo', kind: 'bag', w: 0.42, cat: 'Sacs',
    name: 'Cabas Suède', price: 590,
    short: 'Suède souple, anses tressées.',
    desc: 'Grand cabas en suède souple avec anses tressées et œillets métal. Porté main ou épaule, il avale tout le quotidien.',
    sizes: ['Unique'],
    colors: [PH('Camel', '#b8893f', 'bag-tote-camel', 0.569), PH('Olive', '#6d6230', 'bag-olive', 0.587), PH('Taupe', '#8c7559', 'bag-suede', 0.564)],
    badge: 'Nouveau',
  },
  {
    id: 'sac-bowling', type: 'photo', kind: 'bag', w: 0.3, cat: 'Sacs',
    name: 'Sac Bowling', price: 650,
    short: 'Cuir glacé, poches plaquées.',
    desc: 'Sac bowling en cuir glacé, deux poches plaquées à l’avant et fermeture zippée. Format parfait pour la journée.',
    sizes: ['Unique'],
    colors: [PH('Bordeaux', '#4a1a17', 'bag-bowling', 0.932)],
  },
  {
    id: 'duffel-cuir', type: 'photo', kind: 'bag', w: 0.48, cat: 'Sacs',
    name: 'Duffel Cuir', price: 790,
    short: 'Cuir verni, grand format week-end.',
    desc: 'Duffel en cuir verni noir, poches latérales et anses doublées. Le compagnon des week-ends et de la salle de sport.',
    sizes: ['Unique'],
    colors: [PH('Noir', '#151515', 'bag-duffel-noir', 0.433)],
  },
  {
    id: 'sac-chaine', type: 'photo', kind: 'bag', w: 0.2, cat: 'Sacs',
    name: 'Sac Épaule Chaîne', price: 450,
    short: 'Cuir noir, chaîne argentée amovible.',
    desc: 'Petit sac porté épaule en cuir noir, bandoulière ajustable et chaîne argentée amovible. Le détail qui finit une tenue.',
    sizes: ['Unique'],
    colors: [PH('Noir', '#1a1a1a', 'bag-epaule', 1.823)],
  },
  {
    id: 'mini-sac', type: 'photo', kind: 'bag', w: 0.26, cat: 'Sacs',
    name: 'Mini Sac Demi-lune', price: 420,
    short: 'Forme demi-lune, cuir lisse.',
    desc: 'Mini sac à main en forme de demi-lune, cuir lisse et anse arrondie. Assez grand pour le téléphone, les clés et le rouge à lèvres.',
    sizes: ['Unique'],
    colors: [PH('Gris perle', '#a3a3a6', 'bag-gris', 0.785)],
  },
  {
    id: 'cabas-noir', type: 'photo', kind: 'bag', w: 0.42, cat: 'Sacs',
    name: 'Cabas Œillets', price: 620,
    short: 'Daim noir, œillets et chaîne.',
    desc: 'Cabas en daim noir orné d’œillets métal et d’une anse chaîne. Spacieux, structuré, il passe du bureau au dîner.',
    sizes: ['Unique'],
    colors: [PH('Noir', '#141414', 'bag-tote-noir', 0.668)],
  },
];

export const byId = (id) => PRODUCTS.find((p) => p.id === id);
export const fmt = (n) => n.toLocaleString('fr-MA') + ' DH';
