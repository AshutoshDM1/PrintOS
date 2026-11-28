import { ReducedMotionConfig } from '@animate-ui/react/utils/motion';
import { useState } from 'react';
import { ApiBackend } from '@/services/apiClient';
import { PageMeta, Section } from '@/shared';
import { McpConfigPanel, type SessionMcpKey } from './components/McpConfigPanel';
import { McpKeyCreator } from './components/McpKeyCreator';
import { McpKeysList } from './components/McpKeysList';
import { McpServerHeader } from './components/McpServerHeader';
import { McpKeysDialog } from './dialogs/McpKeysDialog';
import { type McpToolItem, McpToolsDialog } from './dialogs/McpToolsDialog';
import { useCreateMcpKey, useDeleteMcpKey, useMcpKeys, useRevokeMcpKey } from './hooks/useMcpKeys';

const MCP_TOOLS: McpToolItem[] = [
  { name: 'list_blogs', desc: 'List & filter blogs by status, category, or search term' },
  { name: 'get_blog', desc: 'Fetch a single blog post by id or slug' },
  { name: 'create_blog', desc: 'Create a new draft, scheduled, or published blog post' },
  { name: 'update_blog', desc: 'Update title, content, status, tags, or metadata' },
  { name: 'delete_blog', desc: 'Move a blog post to trash' },
  { name: 'restore_blog', desc: 'Restore a trashed blog post to draft' },
];

export function McpServer() {
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [sessionKeys, setSessionKeys] = useState<SessionMcpKey[]>([]);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isKeysOpen, setIsKeysOpen] = useState(false);

  const mcpEndpoint = `${ApiBackend.replace(/\/+$/, '')}/mcp/blogs`;

  const { data, isLoading, isError, error } = useMcpKeys();
  const createMutation = useCreateMcpKey(({ key, rawKey }) => {
    setNewRawKey(rawKey);
    setSessionKeys((prev) => [
      { id: key.id, name: key.name, keyPrefix: key.keyPrefix, rawKey },
      ...prev,
    ]);
    setSelectedKeyId(key.id);
  });
  const revokeMutation = useRevokeMcpKey();
  const deleteMutation = useDeleteMcpKey();

  const items = data?.items ?? [];
  const activeKeys = items.filter((item) => !item.revokedAt);
  const activeKeyCount = data ? activeKeys.length : undefined;

  const activeSessionKeys = sessionKeys.filter((sk) => {
    const serverItem = items.find((item) => item.id === sk.id);
    return serverItem ? !serverItem.revokedAt : true;
  });

  const selectedSessionKey =
    (selectedKeyId ? activeSessionKeys.find((sk) => sk.id === selectedKeyId) : null) ??
    activeSessionKeys[0] ??
    null;

  const resolvedKey = selectedSessionKey?.rawKey ?? '<YOUR_MCP_API_KEY>';
  const effectiveSelectedKeyId = selectedSessionKey?.id ?? null;

  const configSnippet = JSON.stringify(
    {
      mcpServers: {
        'opnix-blogs': {
          url: mcpEndpoint,
          headers: {
            Authorization: `Bearer ${resolvedKey}`,
          },
        },
      },
    },
    null,
    2,
  );

  const setupPrompt = [
    'Connect to the Opnix Labs Blog MCP server so you can manage blog posts on my behalf.',
    '',
    `Endpoint URL: ${mcpEndpoint}`,
    'Header Key: Authorization',
    `Header Value: Bearer ${resolvedKey}`,
    '',
    'Add this server to your MCP configuration:',
    '```json',
    configSnippet,
    '```',
    '',
    'Available tools:',
    ...MCP_TOOLS.map((tool) => `- ${tool.name}: ${tool.desc}`),
  ].join('\n');

  return (
    <ReducedMotionConfig>
      <PageMeta
        title="MCP Server — Opnix Labs CRM"
        description="Connect AI agents to manage Opnix Labs blogs over HTTP with API key authentication."
      />
      <Section className="space-y-6">
        <McpServerHeader
          activeKeyCount={activeKeyCount}
          endpointUrl={mcpEndpoint}
          toolsCount={MCP_TOOLS.length}
          onOpenTools={() => setIsToolsOpen(true)}
        />

        <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
          <div className="flex min-w-0 flex-col gap-6">
            <McpKeyCreator
              isPending={createMutation.isPending}
              newRawKey={newRawKey}
              onCreateKey={(name) => createMutation.mutate(name)}
              onDismissNewKey={() => setNewRawKey(null)}
            />

            <McpKeysList
              items={items}
              isLoading={isLoading}
              isError={isError}
              error={error}
              isRevoking={revokeMutation.isPending}
              revokingId={revokeMutation.variables}
              isDeleting={deleteMutation.isPending}
              deletingId={deleteMutation.variables}
              onRevokeKey={(id) => revokeMutation.mutate(id)}
              onDeleteKey={(id) => deleteMutation.mutate(id)}
              onViewAll={() => setIsKeysOpen(true)}
            />
          </div>

          <div className="flex min-w-0 flex-col">
            <McpConfigPanel
              configSnippet={configSnippet}
              promptText={setupPrompt}
              resolvedKey={resolvedKey}
              hasLiveKey={Boolean(selectedSessionKey)}
              hasExistingKeys={activeKeys.length > 0}
              sessionKeys={activeSessionKeys}
              selectedKeyId={effectiveSelectedKeyId}
              onSelectKey={(id) => setSelectedKeyId(id)}
            />
          </div>
        </div>

        <McpToolsDialog open={isToolsOpen} onOpenChange={setIsToolsOpen} tools={MCP_TOOLS} />
        <McpKeysDialog
          open={isKeysOpen}
          onOpenChange={setIsKeysOpen}
          items={items}
          isRevoking={revokeMutation.isPending}
          revokingId={revokeMutation.variables}
          isDeleting={deleteMutation.isPending}
          deletingId={deleteMutation.variables}
          onRevokeKey={(id) => revokeMutation.mutate(id)}
          onDeleteKey={(id) => deleteMutation.mutate(id)}
        />
      </Section>
    </ReducedMotionConfig>
  );
}
