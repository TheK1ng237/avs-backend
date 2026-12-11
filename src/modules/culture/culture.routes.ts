import { Router } from 'express';
import { CultureController, uploadSvg, uploadSymbolImage } from './culture.controller';
import { CultureService } from './application/culture.service';
import { PrismaCultureRepository } from './infrastructure/PrismaCultureRepository';
import {
  authenticate,
  optionalAuthenticate,
  requireCurator,
  requireAdmin,
} from '@/shared/middlewares/auth.middleware';
import { publicApiRateLimiter, authRateLimiter } from '@/shared/middlewares/security.middleware';
import { db } from '@/infra/database/database';

const router: Router = Router();

// Composition root (Dependency Injection manuelle)
const repository = new PrismaCultureRepository(db);
const service = new CultureService(repository);
const controller = new CultureController(service);

/**
 * @swagger
 * /api/v1/patterns/symbols/catalog:
 *   get:
 *     summary: Lister les symboles culturels
 *     tags: [Symbols]
 *     description: Retourne uniquement les symboles publiés (et reliés à un motif publié, le cas échéant).
 *     responses:
 *       200:
 *         description: Liste des symboles et contexte du motif associé
 */
router.get('/symbols/catalog', optionalAuthenticate, publicApiRateLimiter, controller.listSymbols);
router.get('/symbols', authenticate, controller.listManagedSymbols);
router.post(
  '/symbols',
  authenticate,
  requireCurator,
  uploadSymbolImage.single('image'),
  controller.createSymbol,
);

/**
 * @swagger
 * /api/v1/patterns/{patternId}/symbols:
 *   post:
 *     summary: Ajouter un symbole à un motif
 *     tags: [Symbols]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: patternId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, nameFr, cssPreview, meaning, usage, sacred]
 *             properties:
 *               name: { type: string, maxLength: 128 }
 *               nameFr: { type: string, maxLength: 128 }
 *               cssPreview: { type: string, example: '#D4A017' }
 *               image: { type: string, format: binary, description: "JPEG, PNG, WebP ou GIF, 5 Mo maximum" }
 *               meaning: { type: string, maxLength: 2000 }
 *               usage: { type: string, maxLength: 1000 }
 *               sacred: { type: string, enum: ['true', 'false'] }
 *     responses:
 *       201:
 *         description: Symbole créé
 *       403:
 *         description: Rôle curateur ou administrateur requis
 *       413:
 *         description: Image supérieure à 5 Mo
 */
router.post(
  '/:patternId/symbols',
  authenticate,
  requireCurator,
  uploadSymbolImage.single('image'),
  controller.createSymbol,
);

/**
 * @swagger
 * /api/v1/patterns/symbols/{id}:
 *   patch:
 *     summary: Modifier un symbole
 *     tags: [Symbols]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Symbole mis à jour
 *       403:
 *         description: Rôle curateur ou administrateur requis
 *       413:
 *         description: Image supérieure à 5 Mo
 */
router.patch(
  '/symbols/:id',
  authenticate,
  requireCurator,
  uploadSymbolImage.single('image'),
  controller.updateSymbol,
);
/**
 * @swagger
 * /api/v1/patterns/symbols/{id}/status:
 *   patch:
 *     summary: Update a symbol publication status (admin only)
 *     tags: [Symbols]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [DRAFT, REVIEW, PUBLISHED, REJECTED]
 *     responses:
 *       200:
 *         description: Symbol status updated
 *       403:
 *         description: Admin role required
 */
router.patch('/symbols/:id/status', authenticate, requireAdmin, controller.updateSymbolStatus);

/**
 * @swagger
 * /api/v1/patterns/symbols/{id}:
 *   delete:
 *     summary: Supprimer un symbole
 *     tags: [Symbols]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Symbole supprimé
 *       403:
 *         description: Rôle curateur ou administrateur requis
 */
router.delete('/symbols/:id', authenticate, requireCurator, controller.removeSymbol);

/**
 * @swagger
 * /api/v1/patterns:
 *   get:
 *     summary: Lister les motifs culturels africains
 *     tags: [Patterns]
 *     description: >
 *       Retourne la liste paginée des motifs (Ndop, Adinkra, Kente, Bogolan, Wax…).
 *       Sans authentification, seuls les motifs publiés sont retournés.
 *       Avec authentification, les utilisateurs peuvent voir leurs propres brouillons.
 *       Les motifs retournés incluent toutes les informations du formulaire 3 étapes.
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *         description: Numéro de page
 *       - in: query
 *         name: perPage
 *         schema: { type: integer, default: 20, maximum: 100 }
 *         description: Éléments par page
 *       - in: query
 *         name: region
 *         schema: { $ref: '#/components/schemas/Region' }
 *         description: Filtrer par région africaine
 *       - in: query
 *         name: patternType
 *         schema: { $ref: '#/components/schemas/PatternType' }
 *         description: Filtrer par type de motif
 *       - in: query
 *         name: search
 *         schema: { type: string, maxLength: 128 }
 *         description: Recherche full-text (nom, mots-clés symboliques)
 *     responses:
 *       200:
 *         description: Liste récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items: { $ref: '#/components/schemas/CulturePattern' }
 *             example:
 *               success: true
 *               message: OK
 *               data:
 *                 - id: clx4f2k3d0000v9rg8h1m2n3p
 *                   slug: ndop-bamoum
 *                   nameFr: Ndop des Grassfields
 *                   patternType: ndop
 *                   region: central-africa
 *                   country: CM
 *                   colors: { primary: '#C0573E', secondary: '#F5EBE0', accent: '#1D1D1B' }
 *                   isPublished: true
 *                   viewCount: 247
 *               meta: { page: 1, perPage: 20, totalItems: 42, totalPages: 3 }
 *       429:
 *         description: Trop de requêtes (rate limit)
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/', optionalAuthenticate, publicApiRateLimiter, controller.list);

/**
 * @swagger
 * /api/v1/patterns/recent/global:
 *   get:
 *     summary: Get recent global patterns
 *     tags: [Patterns]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 5 }
 *         description: Number of recent patterns to retrieve
 *     responses:
 *       200:
 *         description: Recent patterns retrieved
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/recent/global', authenticate, controller.getRecentGlobal);

/**
 * @swagger
 * /api/v1/patterns/{slug}:
 *   get:
 *     summary: Obtenir un motif par son slug
 *     description: >
 *       Retourne les détails complets d'un motif culturel.
 *       Incrémente automatiquement le compteur de vues.
 *       Les détails incluent toutes les informations du formulaire 3 étapes:
 *       - Identité complète (noms, localisation, peuple, royaume)
 *       - Description détaillée (histoire, technique, symbolisme)
 *       - Couleurs et assets (palette complète, symboles, sources)
 *     tags: [Patterns]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string, example: ndop-bamoum }
 *         description: Identifiant URL du motif (slug)
 *     responses:
 *       200:
 *         description: Motif trouvé
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data: { $ref: '#/components/schemas/CulturePattern' }
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:slug/share', publicApiRateLimiter, controller.getShareData);
router.get('/:slug', optionalAuthenticate, publicApiRateLimiter, controller.getBySlug);
router.get('/:slug/stats', optionalAuthenticate, publicApiRateLimiter, controller.getStats);

/**
 * @swagger
 * /api/v1/patterns:
 *   post:
 *     summary: Créer un nouveau motif culturel
 *     tags: [Patterns]
 *     description: >
 *       Crée un motif en statut **non publié**. La publication nécessite
 *       une action séparée par un curateur ou un admin.
 *       Le formulaire correspond au wizard en 3 étapes du frontend:
 *       - Étape 1: Identité (noms, type, localisation)
 *       - Étape 2: Description (contexte, symbolisme, usage)
 *       - Étape 3: Couleurs & Assets (palette, fichier SVG, symboles)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               # Step 1: Identity
 *               nameFr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 128
 *                 description: Nom français
 *                 example: Ndop des Grassfields
 *               nameLocal:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 128
 *                 description: Nom langue locale
 *                 example: Ndop
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 128
 *                 description: Nom anglais
 *                 example: Ndop of the Grassfields
 *               patternType:
 *                 type: string
 *                 enum: ['kente', 'bogolan', 'adinkra', 'ndebele', 'ndop', 'wax', 'kuba', 'berber']
 *                 example: ndop
 *               region:
 *                 type: string
 *                 enum: ['west-africa', 'east-africa', 'central-africa', 'north-africa', 'south-africa', 'diaspora']
 *                 example: central-africa
 *               country:
 *                 type: string
 *                 length: 2
 *                 description: Code pays ISO 2 lettres
 *                 example: CM
 *               people:
 *                 type: string
 *                 maxLength: 128
 *                 description: Peuple/groupe ethnique
 *                 example: Communautés des Grassfields (à préciser selon la pièce)
 *               flag:
 *                 type: string
 *                 maxLength: 8
 *                 description: Emoji drapeau
 *                 example: 🇨🇲
 *               coords:
 *                 type: string
 *                 description: Tableau JSON [latitude, longitude]
 *                 example: "[6.6885, -1.6244]"
 *               kingdom:
 *                 type: string
 *                 maxLength: 128
 *                 description: Royaume ou empire
 *                 example: À préciser selon la source historique
 *               era:
 *                 type: string
 *                 maxLength: 64
 *                 description: Période historique
 *                 example: Tradition vivante; datation à établir selon la pièce
 *               license:
 *                 type: string
 *                 enum: ['cc0', 'cc-by', 'cc-by-sa']
 *                 default: cc-by
 *
 *               # Step 2: Description
 *               summary:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 500
 *                 description: Résumé pour listes et aperçus
 *                 example: Exemple de ndop documenté; préciser la pièce et le contexte.
 *               descFr:
 *                 type: string
 *                 minLength: 20
 *                 maxLength: 2000
 *                 description: Description française
 *                 example: Le ndop est un textile documenté chez des communautés bamileke et bamum; préciser la pièce et la source.
 *               descEn:
 *                 type: string
 *                 minLength: 20
 *                 maxLength: 2000
 *                 description: Description anglaise
 *                 example: Ndop is documented among Bamileke and Bamum communities; specify the object and source.
 *               history:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 2000
 *                 description: Contexte historique
 *                 example: Une notice du Textile Museum of Canada rapporte des importations depuis Wukari et une production locale encouragée vers 1910.
 *               technique:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 1000
 *                 description: Technique de fabrication
 *                 example: Bandes de coton assemblées, réserves cousues au fil de raphia avant teinture à l’indigo.
 *               symbolMeaning:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 512
 *                 description: Signification symbolique
 *                 example: Représente l'autorité royale et la connexion avec les ancêtres
 *               ceremonial:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 1000
 *                 description: Usage cérémoniel
 *                 example: Porté lors des cérémonies d'intronisation et des rituels royaux
 *               symbolUsage:
 *                 type: string
 *                 enum: ['ceremonial', 'daily', 'royal', 'spiritual', 'universal']
 *                 example: ceremonial
 *               symbolKeywords:
 *                 type: string
 *                 description: Tableau JSON de mots-clés
 *                 example: '["royauté", "spiritualité", "bamoum", "tradition"]'
 *
 *               # Step 3: Colors & Assets
 *               colors:
 *                 type: string
 *                 description: Tableau JSON d'objets couleurs avec hex, name, meaning
 *                 example: '[{"hex": "#C0573E", "name": "Rouleur", "meaning": "Force et pouvoir"}, {"hex": "#F5EBE0", "name": "Paix", "meaning": "Harmonie et sérénité"}]'
 *               artisanQuote:
 *                 type: string
 *                 description: Objet JSON avec citation artisan (optionnel)
 *                 example: '{"text": "Chaque fil raconte une histoire, chaque motif porte une âme.", "author": "Foumban", "role": "Maître tisserand", "country": "Cameroun"}'
 *               sources:
 *                 type: string
 *                 description: Tableau JSON de sources de référence
 *                 example: '["Archives du palais de Foumban", "Recherches anthropologiques sur les tissus bamoum"]'
 *               symbols:
 *                 type: string
 *                 description: Tableau JSON de symboles constituants avec name, nameFr, meaning, usage, sacred, cssPreview, imageUrl (optionnel)
 *                 example: '[{"name": "Motif", "nameFr": "Motif", "cssPreview": "#D4A017", "meaning": "À documenter", "usage": "À vérifier", "sacred": false}]'
 *
 *               # File upload
 *               svgFile:
 *                 type: string
 *                 format: binary
 *                 description: Fichier SVG du motif (max 2MB, SVG uniquement)
 *             required:
 *               - nameFr
 *               - nameLocal
 *               - nameEn
 *               - patternType
 *               - region
 *               - country
 *               - summary
 *               - descFr
 *               - descEn
 *               - history
 *               - technique
 *               - symbolMeaning
 *               - ceremonial
 *               - symbolUsage
 *               - symbolKeywords
 *               - colors
 *               - sources
 *               - symbols
 *     responses:
 *       201:
 *         description: Motif créé (en attente de publication)
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data: { $ref: '#/components/schemas/CulturePattern' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       409:
 *         description: Un motif avec ce slug existe déjà
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post(
  '/',
  authenticate,
  authRateLimiter,
  uploadSvg.fields([
    { name: 'svgFile', maxCount: 1 },
    { name: 'symbolImage_0', maxCount: 1 },
    { name: 'symbolImage_1', maxCount: 1 },
    { name: 'symbolImage_2', maxCount: 1 },
    { name: 'symbolImage_3', maxCount: 1 },
    { name: 'symbolImage_4', maxCount: 1 },
    { name: 'symbolImage_5', maxCount: 1 },
    { name: 'symbolImage_6', maxCount: 1 },
    { name: 'symbolImage_7', maxCount: 1 },
    { name: 'symbolImage_8', maxCount: 1 },
    { name: 'symbolImage_9', maxCount: 1 },
    { name: 'symbolImage_10', maxCount: 1 },
    { name: 'symbolImage_11', maxCount: 1 },
    { name: 'symbolImage_12', maxCount: 1 },
    { name: 'symbolImage_13', maxCount: 1 },
    { name: 'symbolImage_14', maxCount: 1 },
    { name: 'symbolImage_15', maxCount: 1 },
    { name: 'symbolImage_16', maxCount: 1 },
    { name: 'symbolImage_17', maxCount: 1 },
    { name: 'symbolImage_18', maxCount: 1 },
    { name: 'symbolImage_19', maxCount: 1 },
  ]),
  controller.create,
);

/**
 * @swagger
 * /api/v1/patterns/{id}:
 *   patch:
 *     summary: Mettre à jour un motif culturel
 *     tags: [Patterns]
 *     description: >
 *       Met à jour un motif existant. Seul le créateur ou un admin peut modifier.
 *       Supporte les mêmes champs que la création (tous optionnels).
 *       Le formulaire correspond au wizard en 3 étapes du frontend.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID du motif à mettre à jour
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               # Step 1: Identity (optional)
 *               nameFr:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 128
 *                 description: Nom français
 *                 example: Ndop des Grassfields
 *               nameLocal:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 128
 *                 description: Nom langue locale
 *                 example: Ndop
 *               nameEn:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 128
 *                 description: Nom anglais
 *                 example: Ndop of the Grassfields
 *               patternType:
 *                 type: string
 *                 enum: ['kente', 'bogolan', 'adinkra', 'ndebele', 'ndop', 'wax', 'kuba', 'berber']
 *                 example: ndop
 *               region:
 *                 type: string
 *                 enum: ['west-africa', 'east-africa', 'central-africa', 'north-africa', 'south-africa', 'diaspora']
 *                 example: central-africa
 *               country:
 *                 type: string
 *                 length: 2
 *                 description: Code pays ISO 2 lettres
 *                 example: CM
 *               people:
 *                 type: string
 *                 maxLength: 128
 *                 description: Peuple/groupe ethnique
 *                 example: Communautés des Grassfields (à préciser selon la pièce)
 *               flag:
 *                 type: string
 *                 maxLength: 8
 *                 description: Emoji drapeau
 *                 example: 🇨🇲
 *               coords:
 *                 type: string
 *                 description: Tableau JSON [latitude, longitude]
 *                 example: "[6.6885, -1.6244]"
 *               kingdom:
 *                 type: string
 *                 maxLength: 128
 *                 description: Royaume ou empire
 *                 example: À préciser selon la source historique
 *               era:
 *                 type: string
 *                 maxLength: 64
 *                 description: Période historique
 *                 example: Tradition vivante; datation à établir selon la pièce
 *               license:
 *                 type: string
 *                 enum: ['cc0', 'cc-by', 'cc-by-sa']
 *                 default: cc-by
 *
 *               # Step 2: Description (optional)
 *               summary:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 500
 *                 description: Résumé pour listes et aperçus
 *                 example: Exemple de ndop documenté; préciser la pièce et le contexte.
 *               descFr:
 *                 type: string
 *                 minLength: 20
 *                 maxLength: 2000
 *                 description: Description française
 *                 example: Le ndop est un textile documenté chez des communautés bamileke et bamum; préciser la pièce et la source.
 *               descEn:
 *                 type: string
 *                 minLength: 20
 *                 maxLength: 2000
 *                 description: Description anglaise
 *                 example: Ndop is documented among Bamileke and Bamum communities; specify the object and source.
 *               history:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 2000
 *                 description: Contexte historique
 *                 example: Une notice du Textile Museum of Canada rapporte des importations depuis Wukari et une production locale encouragée vers 1910.
 *               technique:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 1000
 *                 description: Technique de fabrication
 *                 example: Bandes de coton assemblées, réserves cousues au fil de raphia avant teinture à l’indigo.
 *               symbolMeaning:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 512
 *                 description: Signification symbolique
 *                 example: Représente l'autorité royale et la connexion avec les ancêtres
 *               ceremonial:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 1000
 *                 description: Usage cérémoniel
 *                 example: Porté lors des cérémonies d'intronisation et des rituels royaux
 *               symbolUsage:
 *                 type: string
 *                 enum: ['ceremonial', 'daily', 'royal', 'spiritual', 'universal']
 *                 example: ceremonial
 *               symbolKeywords:
 *                 type: string
 *                 description: Tableau JSON de mots-clés
 *                 example: '["royauté", "spiritualité", "bamoum", "tradition"]'
 *
 *               # Step 3: Colors & Assets (optional)
 *               colors:
 *                 type: string
 *                 description: Tableau JSON d'objets couleurs avec hex, name, meaning
 *                 example: '[{"hex": "#C0573E", "name": "Rouleur", "meaning": "Force et pouvoir"}, {"hex": "#F5EBE0", "name": "Paix", "meaning": "Harmonie et sérénité"}]'
 *               artisanQuote:
 *                 type: string
 *                 description: Objet JSON avec citation artisan (optionnel)
 *                 example: '{"text": "Chaque fil raconte une histoire, chaque motif porte une âme.", "author": "Foumban", "role": "Maître tisserand", "country": "Cameroun"}'
 *               sources:
 *                 type: string
 *                 description: Tableau JSON de sources de référence
 *                 example: '["Archives du palais de Foumban", "Recherches anthropologiques sur les tissus bamoum"]'
 *               symbols:
 *                 type: string
 *                 description: Tableau JSON de symboles constituants avec name, nameFr, meaning, usage, sacred, cssPreview, imageUrl (optionnel)
 *                 example: '[{"name": "Motif", "nameFr": "Motif", "cssPreview": "#D4A017", "meaning": "À documenter", "usage": "À vérifier", "sacred": false}]'
 *
 *               # File upload (optional)
 *               svgFile:
 *                 type: string
 *                 format: binary
 *                 description: Fichier SVG du motif (max 2MB, SVG uniquement)
 *     responses:
 *       200:
 *         description: Motif mis à jour avec succès
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data: { $ref: '#/components/schemas/CulturePattern' }
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         $ref: '#/components/responses/ValidationError'
 */
router.patch(
  '/:id',
  authenticate,
  authRateLimiter,
  uploadSvg.fields([
    { name: 'svgFile', maxCount: 1 },
    { name: 'symbolImage_0', maxCount: 1 },
    { name: 'symbolImage_1', maxCount: 1 },
    { name: 'symbolImage_2', maxCount: 1 },
    { name: 'symbolImage_3', maxCount: 1 },
    { name: 'symbolImage_4', maxCount: 1 },
    { name: 'symbolImage_5', maxCount: 1 },
    { name: 'symbolImage_6', maxCount: 1 },
    { name: 'symbolImage_7', maxCount: 1 },
    { name: 'symbolImage_8', maxCount: 1 },
    { name: 'symbolImage_9', maxCount: 1 },
    { name: 'symbolImage_10', maxCount: 1 },
    { name: 'symbolImage_11', maxCount: 1 },
    { name: 'symbolImage_12', maxCount: 1 },
    { name: 'symbolImage_13', maxCount: 1 },
    { name: 'symbolImage_14', maxCount: 1 },
    { name: 'symbolImage_15', maxCount: 1 },
    { name: 'symbolImage_16', maxCount: 1 },
    { name: 'symbolImage_17', maxCount: 1 },
    { name: 'symbolImage_18', maxCount: 1 },
    { name: 'symbolImage_19', maxCount: 1 },
  ]),
  controller.update,
);

/**
 * @swagger
 * /api/v1/patterns/{id}/status:
 *   patch:
 *     summary: Mettre à jour le statut d'un motif
 *     tags: [Patterns]
 *     description: Change le statut d'un motif (DRAFT, PUBLISHED, REVIEW, REJECTED). Requiert le rôle **curator** ou **admin**.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID du motif
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [DRAFT, PUBLISHED, REVIEW, REJECTED]
 *                 description: Nouveau statut
 *     responses:
 *       200:
 *         description: Statut mis à jour
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/status', authenticate, requireCurator, controller.updateStatus);

/**
 * @swagger
 * /api/v1/patterns/{id}/featured:
 *   patch:
 *     summary: Mettre en vedette ou retirer des vedettes
 *     tags: [Patterns]
 *     description: Active ou désactive la mise en vedette d'un motif. Requiert le rôle **admin**.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID du motif
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               featured:
 *                 type: boolean
 *                 description: true pour mettre en vedette, false pour retirer
 *     responses:
 *       200:
 *         description: Mis en vedette ou retiré des vedettes
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id/featured', authenticate, requireAdmin, controller.toggleFeatured);

/**
 * @swagger
 * /api/v1/patterns/{id}:
 *   delete:
 *     summary: Supprimer un motif culturel
 *     tags: [Patterns]
 *     description: Suppression définitive. Requiert le rôle **admin**.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID du motif à supprimer
 *     responses:
 *       204:
 *         description: Motif supprimé (aucun contenu retourné)
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', authenticate, requireAdmin, controller.remove);

/**
 * @swagger
 * /api/v1/patterns/{id}/download:
 *   get:
 *     summary: Télécharger le SVG d'un motif
 *     tags: [Patterns]
 *     description: Télécharge le fichier SVG du motif et incrémente le compteur de téléchargements.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID du motif
 *     responses:
 *       200:
 *         description: Fichier SVG téléchargé
 *         content:
 *           image/svg+xml:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:slug/preview', publicApiRateLimiter, controller.preview);
router.get('/:id/download', publicApiRateLimiter, controller.download);
router.post('/:id/view', optionalAuthenticate, publicApiRateLimiter, controller.trackView);

export default router;
