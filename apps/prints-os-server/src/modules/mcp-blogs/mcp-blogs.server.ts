import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { and, eq, isNull } from 'drizzle-orm';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { db } from '../../db/index.js';
import { mcpApiKey } from '../../db/schema.js';
import { createBlog } from '../blogs/controllers/create-blog.controller.js';
import { deleteBlog, restoreBlog } from '../blogs/controllers/delete-blog.controller.js';
import {
  getBlogById,
  getBlogBySlug,
  listBlogs,
} from '../blogs/controllers/get-blogs.controller.js';
import { updateBlog } from '../blogs/controllers/update-blog.controller.js';
import { hashMcpKey } from '../mcp-keys/mcp-keys.route.js';

function createBlogMcpServer(userId: string) {
  const server = new McpServer({
    name: 'opnix-labs-blogs',
    version: '1.0.0',
  });

  server.tool(
    'list_blogs',
    'List and filter blog posts by status, category, or search term.',
    {
      status: z.enum(['draft', 'published', 'scheduled', 'archived']).optional(),
      category: z.string().optional(),
      search: z.string().optional(),
      trashed: z.boolean().optional(),
      limit: z.number().int().min(1).max(100).optional(),
      offset: z.number().int().min(0).optional(),
    },
    async (args) => {
      const result = await listBlogs(db, {
        status: args.status,
        category: args.category,
        search: args.search,
        trashed: args.trashed ?? false,
        limit: args.limit ?? 20,
        offset: args.offset ?? 0,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.tool(
    'get_blog',
    'Get a single blog post by id or slug.',
    {
      id: z.string().uuid().optional(),
      slug: z.string().optional(),
    },
    async (args) => {
      if (!args.id && !args.slug) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Provide either id or slug.' }],
        };
      }
      const blog = args.id ? await getBlogById(db, args.id) : await getBlogBySlug(db, args.slug!);
      return {
        content: [{ type: 'text', text: JSON.stringify(blog, null, 2) }],
      };
    },
  );

  server.tool(
    'create_blog',
    'Create a new blog post (draft, published, or scheduled).',
    {
      title: z.string().min(1),
      slug: z.string().optional(),
      summary: z.string().optional(),
      content: z.string().optional(),
      contentFormat: z.enum(['markdown', 'react']).optional(),
      coverImage: z.string().optional(),
      category: z.string().optional(),
      tags: z.array(z.string()).optional(),
      status: z.enum(['draft', 'published', 'scheduled', 'archived']).optional(),
      scheduledAt: z.string().optional(),
    },
    async (args) => {
      const created = await createBlog(
        db,
        {
          title: args.title,
          slug: args.slug,
          summary: args.summary ?? '',
          content: args.content ?? '',
          contentFormat: args.contentFormat ?? 'markdown',
          coverImage: args.coverImage,
          category: args.category ?? 'General',
          tags: args.tags ?? [],
          status: args.status ?? 'draft',
          scheduledAt: args.scheduledAt,
        },
        userId,
      );
      return {
        content: [{ type: 'text', text: JSON.stringify(created, null, 2) }],
      };
    },
  );

  server.tool(
    'update_blog',
    'Update an existing blog post by id.',
    {
      id: z.string().uuid(),
      title: z.string().optional(),
      slug: z.string().optional(),
      summary: z.string().optional(),
      content: z.string().optional(),
      contentFormat: z.enum(['markdown', 'react']).optional(),
      coverImage: z.string().nullable().optional(),
      category: z.string().optional(),
      tags: z.array(z.string()).optional(),
      status: z.enum(['draft', 'published', 'scheduled', 'archived']).optional(),
      scheduledAt: z.string().nullable().optional(),
    },
    async (args) => {
      const updated = await updateBlog(db, args);
      return {
        content: [{ type: 'text', text: JSON.stringify(updated, null, 2) }],
      };
    },
  );

  server.tool(
    'delete_blog',
    'Move a blog post to trash by id.',
    { id: z.string().uuid() },
    async ({ id }) => {
      const result = await deleteBlog(db, id);
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  server.tool(
    'restore_blog',
    'Restore a trashed blog post to draft by id.',
    { id: z.string().uuid() },
    async ({ id }) => {
      const result = await restoreBlog(db, id);
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    },
  );

  return server;
}

function extractApiKey(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7).trim() || null;
  }
  const xApiKey = req.headers['x-api-key'];
  if (typeof xApiKey === 'string' && xApiKey.trim()) {
    return xApiKey.trim();
  }
  return null;
}

export async function handleBlogMcpRequest(req: Request, res: Response) {
  const rawKey = extractApiKey(req);
  if (!rawKey) {
    res.status(401).json({
      error: 'Missing API key. Pass Authorization: Bearer <key> or x-api-key header.',
    });
    return;
  }

  const keyHash = hashMcpKey(rawKey);
  const [keyRecord] = await db
    .select()
    .from(mcpApiKey)
    .where(and(eq(mcpApiKey.keyHash, keyHash), isNull(mcpApiKey.revokedAt)))
    .limit(1);

  if (!keyRecord) {
    res.status(401).json({ error: 'Invalid or revoked MCP API key.' });
    return;
  }

  await db.update(mcpApiKey).set({ lastUsedAt: new Date() }).where(eq(mcpApiKey.id, keyRecord.id));

  const server = createBlogMcpServer(keyRecord.userId);
  const transport = new StreamableHTTPServerTransport({});

  res.on('close', () => {
    transport.close().catch(() => {});
    server.close().catch(() => {});
  });

  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}
