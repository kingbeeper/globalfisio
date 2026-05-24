import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { services } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const now = new Date();

    const publishedPosts = await prisma.blogPost
        .findMany({
            where: { isPublished: true },
            select: { slug: true, updatedAt: true },
            orderBy: { publishedAt: "desc" },
        })
        .catch(() => []);

    return [
        { url: `${SITE_URL}/`,            lastModified: now, changeFrequency: "monthly", priority: 1.0 },
        { url: `${SITE_URL}/blog`,        lastModified: now, changeFrequency: "weekly",  priority: 0.7 },
        ...services.map(s => ({
            url: `${SITE_URL}/servicios/${s.slug}`,
            lastModified: now,
            changeFrequency: "monthly" as const,
            priority: 0.8,
        })),
        ...publishedPosts.map(p => ({
            url: `${SITE_URL}/blog/${p.slug}`,
            lastModified: p.updatedAt,
            changeFrequency: "monthly" as const,
            priority: 0.6,
        })),
        { url: `${SITE_URL}/privacidad`,  lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
        { url: `${SITE_URL}/aviso-legal`, lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
        { url: `${SITE_URL}/cookies`,     lastModified: now, changeFrequency: "yearly",  priority: 0.3 },
    ];
}
