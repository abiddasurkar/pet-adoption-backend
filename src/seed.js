import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Pet from './models/Pet.js';

dotenv.config();

const FALLBACK_SVG = (emoji, bg) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="${bg}"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" font-size="140">${emoji}</text></svg>`
  ).toString('base64')}`;

async function fetchBase64Image(url, fallbackEmoji, fallbackBg) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${contentType.split(';')[0]};base64,${buf.toString('base64')}`;
  } catch {
    return FALLBACK_SVG(fallbackEmoji, fallbackBg);
  }
}

const SAMPLE_PETS = [
  {
    name: 'Luna',
    species: 'dog',
    breed: 'Golden Retriever',
    age: 'young',
    size: 'large',
    gender: 'female',
    healthStatus: 'excellent',
    temperament: ['affectionate', 'playful', 'social'],
    description: 'Friendly Golden Retriever who loves morning walks, fetch, and cuddling on the couch.',
    status: 'available',
    isFeatured: true,
    imageUrl: 'https://images.dog.ceo/breeds/retriever-golden/n02099601_100.jpg',
    emoji: '🐕',
    bg: '#FEF3C7',
  },
  {
    name: 'Milo',
    species: 'cat',
    breed: 'British Shorthair',
    age: 'adult',
    size: 'medium',
    gender: 'male',
    healthStatus: 'excellent',
    temperament: ['calm', 'affectionate', 'independent'],
    description: 'Gentle indoor cat who enjoys sunny windowsills and quiet evenings.',
    status: 'available',
    isFeatured: true,
    imageUrl: 'https://cdn2.thecatapi.com/images/0XYvRd7oD.jpg',
    emoji: '🐈',
    bg: '#EDE9FE',
  },
  {
    name: 'Charlie',
    species: 'dog',
    breed: 'Beagle',
    age: 'baby',
    size: 'small',
    gender: 'male',
    healthStatus: 'good',
    temperament: ['playful', 'energetic', 'social'],
    description: 'Curious Beagle puppy vaccinated and ready for an active family.',
    status: 'available',
    isFeatured: true,
    imageUrl: 'https://images.dog.ceo/breeds/beagle/n02088364_11136.jpg',
    emoji: '🐶',
    bg: '#DBEAFE',
  },
  {
    name: 'Bella',
    species: 'cat',
    breed: 'Siamese',
    age: 'young',
    size: 'small',
    gender: 'female',
    healthStatus: 'excellent',
    temperament: ['social', 'playful', 'affectionate'],
    description: 'Vocal, affectionate Siamese who loves interactive wand toys.',
    status: 'available',
    isFeatured: false,
    imageUrl: 'https://cdn2.thecatapi.com/images/ai6Jps4sx.jpg',
    emoji: '🐱',
    bg: '#FCE7F3',
  },
  {
    name: 'Clover',
    species: 'rabbit',
    breed: 'Holland Lop',
    age: 'young',
    size: 'small',
    gender: 'female',
    healthStatus: 'excellent',
    temperament: ['calm', 'shy', 'affectionate'],
    description: 'Litter-trained Holland Lop bunny who loves fresh greens and gentle petting.',
    status: 'available',
    isFeatured: true,
    imageUrl: '',
    emoji: '🐇',
    bg: '#DCFCE7',
  },
  {
    name: 'Kiwi',
    species: 'bird',
    breed: 'Cockatiel',
    age: 'adult',
    size: 'small',
    gender: 'male',
    healthStatus: 'good',
    temperament: ['social', 'playful'],
    description: 'Cheerful Cockatiel who whistles tunes and enjoys shoulder perches.',
    status: 'available',
    isFeatured: false,
    imageUrl: '',
    emoji: '🦜',
    bg: '#FEF9C3',
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is required');
    process.exit(1);
  }

  await mongoose.connect(uri);
  const existingCount = await Pet.countDocuments({});
  if (existingCount > 0 && !process.argv.includes('--force')) {
    console.log(`Database already has ${existingCount} pets. Pass --force to add sample pets.`);
    await mongoose.disconnect();
    return;
  }

  const docs = await Promise.all(
    SAMPLE_PETS.map(async ({ imageUrl, emoji, bg, ...rest }) => ({
      ...rest,
      photoBase64: imageUrl
        ? await fetchBase64Image(imageUrl, emoji, bg)
        : FALLBACK_SVG(emoji, bg),
    }))
  );

  const inserted = await Pet.insertMany(docs);
  console.log(`Seeded ${inserted.length} sample pets.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
