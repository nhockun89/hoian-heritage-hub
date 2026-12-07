import { and, desc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { categories, placeContents, placeMedia, placeMediaAssignments, places, tags } from "../../../src/db/schema";
import type { DbClient } from "../db";
import { parseLimit } from "../limit";

export function registerCatalogRoutes(app: FastifyInstance, { db }: DbClient) {
  app.get("/api/categories", async () => {
    const rows = await db.select().from(categories).orderBy(categories.sort_order, categories.name);
    return { items: rows };
  });

  app.get("/api/tags", async () => {
    const rows = await db.select().from(tags).orderBy(tags.name);
    return { items: rows };
  });

  app.get<{ Querystring: { limit?: string } }>("/api/places", async (request) => {
    const limit = parseLimit(request.query.limit);
    const rows = await db
      .select()
      .from(places)
      .where(eq(places.published, true))
      .orderBy(desc(places.created_at))
      .limit(limit);
    return { items: rows, meta: { limit } };
  });

  app.get<{ Params: { locationId: string; categoryId: string; slug: string } }>(
    "/api/places/:locationId/:categoryId/:slug",
    async (request, reply) => {
      const { locationId, categoryId, slug } = request.params;
      const [place] = await db
        .select()
        .from(places)
        .where(
          and(
            eq(places.location_id, locationId),
            eq(places.category_id, categoryId),
            eq(places.slug, slug),
            eq(places.published, true),
          ),
        )
        .limit(1);

      if (!place) return reply.code(404).send({ error: "place_not_found" });

      const contents = await db
        .select()
        .from(placeContents)
        .where(eq(placeContents.place_id, place.id))
        .orderBy(placeContents.sort_order);

      const media = await db
        .select({
          id: placeMedia.id,
          type: placeMedia.type,
          era: placeMedia.era,
          url: placeMedia.url,
          thumbnail_url: placeMedia.thumbnail_url,
          medium_url: placeMedia.medium_url,
          large_url: placeMedia.large_url,
          alt_text: placeMedia.alt_text,
          caption: placeMedia.caption,
          credit: placeMedia.credit,
          role: placeMediaAssignments.role,
          sort_order: placeMediaAssignments.sort_order,
        })
        .from(placeMediaAssignments)
        .innerJoin(placeMedia, eq(placeMediaAssignments.media_id, placeMedia.id))
        .where(eq(placeMediaAssignments.place_id, place.id))
        .orderBy(placeMediaAssignments.sort_order);

      return { place, contents, media };
    },
  );
}