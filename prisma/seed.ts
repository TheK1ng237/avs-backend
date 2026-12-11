import { PrismaClient, PatternType, Status } from '@prisma/client';
import { ensureSuperAdmin } from '../src/infrastructure/database/ensure-super-admin';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding AVS Backend…');

  const superAdmin = await ensureSuperAdmin(prisma);

  // Patterns à créer
  const patterns = [
    
    {
      slug: 'kente-ashanti',
      name: 'Kente Asante-Akan',
      nameLocal: 'Kente',
      imgUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Kente-brand.png/320px-Kente-brand.png',
      type: PatternType.KENTE,
      cssClass: 'pattern-kente',
      era: 'XIXe siècle (objet du Met no 85576)',
      license: 'CC BY 4.0',
      summary: 'Le Met documente un tissu de prestige masculin Asante-Akan du XIXe siècle, de Kumasi, réalisé en coton et soie. Cette notice concerne une pièce précise.',
      history: 'Cette fiche s’appuie sur l’objet du Met no 85576, attribué à un artiste Asante-Akan et daté du XIXe siècle; elle ne présente pas un récit d’origine général comme un fait établi.',
      technique: 'Le catalogue décrit un textile tissé en bandes étroites assemblées; la pièce no 85576 est en coton et soie.',
      ceremonial: 'La notice du Met qualifie la pièce no 85576 de tissu de prestige; les usages ne sont pas généralisés à toutes les pièces.',
      sources: ['https://www.metmuseum.org/art/collection/search/85576'],
      status: Status.PUBLISHED,
      isFeatured: true,
      symbolism: {
        create: {
          meaning: 'Les significations doivent être établies pour chaque motif, objet et contexte. Aucune signification traditionnelle n’est attribuée aux couleurs de l’aperçu AVS.',
          keywords: ['interprétation AVS', 'contexte à vérifier'],
          usage: 'À vérifier pour chaque pièce documentée.',
        },
      },
      origin: {
        create: {
          people: 'Ashanti',
          region: 'Afrique de l\'Ouest',
          country: 'Ghana',
          flag: '🇬🇭',
          coords: [7.9465, -1.0232],
        },
      },
      colors: {
        create: [
          { hex: '#FFD700', name: 'Or AVS', meaning: 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.' },
          { hex: '#228B22', name: 'Vert AVS', meaning: 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.' },
          { hex: '#DC143C', name: 'Rouge AVS', meaning: 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.' },
          { hex: '#000000', name: 'Noir AVS', meaning: 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.' },
        ],
      },
    },
    {
      slug: 'bogolan-mali',
      name: 'Bogolan du Mali',
      nameLocal: 'Bògòlanfini',
      imgUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Bogolan.jpg/320px-Bogolan.jpg',
      type: PatternType.BOGOLAN,
      cssClass: 'pattern-bogolan',
      era: 'Première moitié du XXe siècle (objet du Met no 312395)',
      license: 'CC BY 4.0',
      summary: 'Le Met documente un bògòlanfini bamana du Mali, daté de la première moitié du XXe siècle. La notice décrit un tissu de coton tissé en bandes et décoré par réserve avec des extraits végétaux et de la boue.',
      history: 'La date de la première moitié du XXe siècle concerne l’objet du Met no 312395 et ne date pas l’origine générale de la tradition.',
      technique: 'La notice du Met décrit des bandes de coton tissées puis assemblées, décorées par des femmes avec un procédé de réserve utilisant des extraits végétaux et de la boue.',
      symbolism: {
        create: {
          meaning: 'La notice du Met indique que des motifs précis peuvent représenter des objets du quotidien et, combinés, exprimer un proverbe, un chant, un message ou un événement historique. Le sens dépend du contexte.',
          keywords: ['motifs contextuels', 'référence à l’objet'],
          usage: 'Ne pas attribuer de signification à un motif sans référence à une pièce précise.',
        },
      },
      ceremonial: 'La notice du Met décrit un wrapper particulier porté lors de périodes de transition, notamment avant le mariage ou après un accouchement; cet usage est rattaché à l’objet catalogué.',
      sources: ['https://www.metmuseum.org/art/collection/search/312395'],
      status: Status.PUBLISHED,
      isFeatured: false,
      origin: {
        create: {
          people: 'Bamana',
          region: 'Afrique de l\'Ouest',
          country: 'Mali',
          flag: '🇲🇱',
          coords: [17.5707, -3.9962],
        },
      },
      colors: {
        create: [
          { hex: '#8B4513', name: 'Brun AVS', meaning: 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.' },
          { hex: '#F5DEB3', name: 'Beige AVS', meaning: 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.' },
          { hex: '#000000', name: 'Noir AVS', meaning: 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.' },
        ],
      },
    },
    {
      slug: 'adinkra-akan',
      name: 'Aperçu Adinkra AVS',
      nameLocal: 'Adinkra',
      imgUrl: '',
      type: PatternType.ADINKRA,
      cssClass: 'pattern-adinkra',
      era: 'À documenter',
      license: 'proprietary',
      summary: 'Aperçu graphique AVS. Les informations historiques, les techniques et les significations restent à vérifier à partir de références institutionnelles.',
      history: 'À documenter à partir de sources vérifiées; aucun récit d’origine n’est présenté comme un fait établi.',
      technique: 'À vérifier à partir d’une pièce textile et d’une référence documentées.',
      symbolism: {
        create: {
          meaning: 'Aucune signification n’est attribuée sans référence précise à un symbole et à son contexte.',
          keywords: [],
          usage: 'À vérifier pour chaque symbole et chaque pièce.',
        },
      },
      ceremonial: 'À vérifier selon la pièce, la période et le contexte documentés.',
      sources: [],
      status: Status.PUBLISHED,
      isFeatured: false,
      origin: {
        create: {
          people: 'Attribution à documenter',
          region: 'À vérifier',
          country: 'À vérifier',
          flag: '',
          coords: [],
        },
      },
      colors: {
        create: [
          { hex: '#000000', name: 'Noir AVS', meaning: 'Couleur de l’aperçu AVS; aucune signification traditionnelle attribuée.' },
          { hex: '#D4A017', name: 'Or AVS', meaning: 'Couleur de l’aperçu AVS; aucune signification traditionnelle attribuée.' },
          { hex: '#C0573E', name: 'Rouge AVS', meaning: 'Couleur de l’aperçu AVS; aucune signification traditionnelle attribuée.' },
        ],
      },
    },
  ];

  // Créer ou mettre à jour les patterns
  for (const patternData of patterns) {
    const existing = await prisma.pattern.findUnique({
      where: { slug: patternData.slug },
    });

    if (existing) {
      await prisma.pattern.update({
        where: { slug: patternData.slug },
        data: {
          name: existing.name ?? patternData.name,
          imgUrl: existing.imgUrl ?? patternData.imgUrl,
        },
      });

      console.log(`✏️ Mis à jour : ${patternData.slug}`);
    } else {
      await prisma.pattern.create({
        data: {
          ...patternData,
          creator: {
            connect: {
              id: superAdmin.id,
            },
          },
        },
      });

      console.log(`✅ Créé : ${patternData.slug}`);
    }
  }

  console.log('🎉 Seed terminé !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur seed :', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
