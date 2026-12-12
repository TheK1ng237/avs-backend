UPDATE "patterns"
SET
  "name" = 'Kente Asante-Akan',
  "nameLocal" = 'Kente',
  "era" = 'XIXe siècle (objet du Met no 85576)',
  "summary" = 'Le Met documente un tissu de prestige masculin Asante-Akan du XIXe siècle, de Kumasi, réalisé en coton et soie. Cette notice concerne une pièce précise.',
  "history" = 'Cette fiche s’appuie sur l’objet du Met no 85576, attribué à un artiste Asante-Akan et daté du XIXe siècle; elle ne présente pas un récit d’origine général comme un fait établi.',
  "technique" = 'Le catalogue décrit un textile tissé en bandes étroites assemblées; la pièce no 85576 est en coton et soie.',
  "ceremonial" = 'La notice du Met qualifie la pièce no 85576 de tissu de prestige; les usages ne sont pas généralisés à toutes les pièces.',
  "sources" = ARRAY['https://www.metmuseum.org/art/collection/search/85576']::text[],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" IN ('kente-ashanti', 'kente-asante');

UPDATE "patterns"
SET
  "name" = 'Bògòlanfini',
  "nameLocal" = 'Bògòlanfini',
  "era" = 'Première moitié du XXe siècle (objet du Met no 312395)',
  "summary" = 'Le Met documente un bògòlanfini bamana du Mali, daté de la première moitié du XXe siècle. La notice décrit un tissu de coton tissé en bandes et décoré par réserve avec des extraits végétaux et de la boue.',
  "history" = 'La date de la première moitié du XXe siècle concerne l’objet du Met no 312395 et ne date pas l’origine générale de la tradition.',
  "technique" = 'La notice du Met décrit des bandes de coton tissées puis assemblées, décorées par des femmes avec un procédé de réserve utilisant des extraits végétaux et de la boue.',
  "ceremonial" = 'La notice du Met décrit un wrapper particulier porté lors de périodes de transition, notamment avant le mariage ou après un accouchement; cet usage est rattaché à l’objet catalogué.',
  "sources" = ARRAY['https://www.metmuseum.org/art/collection/search/312395']::text[],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" IN ('bogolan-mali', 'bogolan-malien');

UPDATE "patterns"
SET
  "name" = 'Ndop des Grassfields',
  "nameLocal" = 'Ndop',
  "era" = 'Tradition vivante; pièces documentées des XIXe et XXe siècles',
  "summary" = 'Le ndop est un textile de prestige des Grassfields camerounais. Une notice du Textile Museum of Canada documente une pièce en coton filé à la main, tissée en bandes, assemblée puis teinte à l’indigo par réserve cousue.',
  "history" = 'Le Textile Museum of Canada indique que des étoffes de ndop étaient importées de Wukari (Nigeria), où elles étaient fabriquées par les Jukun, puis utilisées par des communautés bamileke et bamum. La notice rapporte qu’autour de 1910 le roi Njoya encouragea la production locale. Le ndop n’est pas présenté comme exclusivement bamum.',
  "technique" = 'Des bandes de coton filé à la main sont assemblées; des réserves sont cousues avec du fil de raphia avant la teinture à l’indigo. Le fil de réserve est ensuite retiré pour révéler le motif.',
  "ceremonial" = 'Les usages précis dépendent de la pièce et du contexte; consulter la référence associée avant toute attribution.',
  "sources" = ARRAY['https://textilemuseum.ca/collection/royal-display-cloth-ndop-t94-3021/']::text[],
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'ndop-bamoum';

UPDATE "patterns"
SET "imgUrl" = ''
WHERE "slug" = 'kente-ashanti'
  AND "imgUrl" = 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Kente-brand.png/320px-Kente-brand.png';

UPDATE "patterns"
SET "imgUrl" = ''
WHERE "slug" = 'bogolan-mali'
  AND "imgUrl" = 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Bogolan.jpg/320px-Bogolan.jpg';

UPDATE "patterns"
SET
  "name" = 'Aperçu Adinkra AVS',
  "nameLocal" = 'Adinkra',
  "era" = 'À documenter',
  "license" = 'proprietary',
  "summary" = 'Aperçu graphique AVS. Les informations historiques, les techniques et les significations restent à vérifier à partir de références institutionnelles.',
  "history" = 'À documenter à partir de sources vérifiées; aucun récit d’origine n’est présenté comme un fait établi.',
  "technique" = 'À vérifier à partir d’une pièce textile et d’une référence documentées.',
  "ceremonial" = 'À vérifier selon la pièce, la période et le contexte documentés.',
  "sources" = ARRAY[]::text[],
  "imgUrl" = '',
  "isFeatured" = false,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'adinkra-akan';

UPDATE "origins"
SET "people" = 'Peuples des Grassfields (Bamiléké et Bamum selon les pièces documentées)'
WHERE "patternId" IN (
  SELECT "id" FROM "patterns" WHERE "slug" = 'ndop-bamoum'
);

UPDATE "origins"
SET
  "people" = 'Attribution à documenter',
  "region" = 'À vérifier',
  "country" = 'À vérifier',
  "flag" = '',
  "coords" = ARRAY[]::double precision[]
WHERE "patternId" IN (
  SELECT "id" FROM "patterns" WHERE "slug" = 'adinkra-akan'
);

UPDATE "symbolism"
SET
  "meaning" = 'Les significations doivent être établies pour chaque motif, objet et contexte. Aucune signification traditionnelle n’est attribuée aux couleurs de l’aperçu AVS.',
  "keywords" = ARRAY['interprétation AVS', 'contexte à vérifier']::text[],
  "usage" = 'À vérifier pour chaque pièce documentée.'
WHERE "patternId" IN (
  SELECT "id" FROM "patterns" WHERE "slug" IN ('kente-ashanti', 'kente-asante')
);

UPDATE "symbolism"
SET
  "meaning" = 'La notice du Met indique que des motifs précis peuvent représenter des objets du quotidien et, combinés, exprimer un proverbe, un chant, un message ou un événement historique. Le sens dépend du contexte.',
  "keywords" = ARRAY['motifs contextuels', 'référence à l’objet']::text[],
  "usage" = 'Ne pas attribuer de signification à un motif sans référence à une pièce précise.'
WHERE "patternId" IN (
  SELECT "id" FROM "patterns" WHERE "slug" IN ('bogolan-mali', 'bogolan-malien')
);

UPDATE "symbolism"
SET
  "meaning" = 'Les significations doivent être rattachées à un motif, un objet et une communauté précis. Aucune signification traditionnelle n’est attribuée à la géométrie CSS AVS.',
  "keywords" = ARRAY['interprétation AVS', 'contexte à vérifier']::text[],
  "usage" = 'À vérifier pour chaque pièce.'
WHERE "patternId" IN (
  SELECT "id" FROM "patterns" WHERE "slug" = 'ndop-bamoum'
);

UPDATE "symbolism"
SET
  "meaning" = 'Aucune signification n’est attribuée sans référence précise à un symbole et à son contexte.',
  "keywords" = ARRAY[]::text[],
  "usage" = 'À vérifier pour chaque symbole et chaque pièce.'
WHERE "patternId" IN (
  SELECT "id" FROM "patterns" WHERE "slug" = 'adinkra-akan'
);

UPDATE "pattern_colors"
SET "meaning" = 'Couleur de la palette graphique AVS; aucun sens traditionnel attribué.'
WHERE "patternId" IN (
  SELECT "id" FROM "patterns"
  WHERE "slug" IN ('kente-ashanti', 'kente-asante', 'bogolan-mali', 'bogolan-malien', 'ndop-bamoum')
);

UPDATE "pattern_colors"
SET "meaning" = 'Couleur de l’aperçu AVS; aucune signification traditionnelle attribuée.'
WHERE "patternId" IN (
  SELECT "id" FROM "patterns" WHERE "slug" = 'adinkra-akan'
);

DELETE FROM "symbols"
WHERE "name" = 'Oyokoman'
  AND "patternId" IN (
    SELECT "id" FROM "patterns" WHERE "slug" IN ('kente-ashanti', 'kente-asante')
  );

DELETE FROM "symbols"
WHERE "name" = 'Sankofa'
  AND "patternId" IN (
    SELECT "id" FROM "patterns" WHERE "slug" IN ('bogolan-mali', 'bogolan-malien')
  );

DELETE FROM "symbols"
WHERE "name" = 'Gye Nyame'
  AND "meaning" = 'La suprématie de Dieu sur toutes choses — le symbole Adinkra le plus populaire'
  AND "usage" = 'Omniprésent dans la culture Akan, sur les vêtements, bijoux et décorations'
  AND "patternId" IN (
    SELECT "id" FROM "patterns" WHERE "slug" = 'adinkra-akan'
  );

DELETE FROM "artisan_quotes"
WHERE ("author" = 'Kofi Mensah' AND "patternId" IN (
    SELECT "id" FROM "patterns" WHERE "slug" IN ('kente-ashanti', 'kente-asante')
  ))
  OR ("author" = 'Aminata Coulibaly' AND "patternId" IN (
    SELECT "id" FROM "patterns" WHERE "slug" IN ('bogolan-mali', 'bogolan-malien')
  ))
  OR ("author" = 'Kwame Asante' AND "patternId" IN (
    SELECT "id" FROM "patterns" WHERE "slug" = 'adinkra-akan'
  ));
