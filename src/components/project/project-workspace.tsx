"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  ReactFlowProvider,
  applyNodeChanges,
  type Connection,
  type Edge,
  type Node
} from 'reactflow';
import { Copy, Link2, Plus, Share2, WandSparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { defaultBoardName, relationshipTheme } from '@/lib/constants';
import { createBrowserSupabaseClient } from '@/lib/supabase/browser';
import { createBoard, deleteBoard } from '@/services/boards';
import { createCharacter, deleteCharacter, moveCharacter, updateCharacter } from '@/services/characters';
import { createRelationship } from '@/services/relationships';
import { ensureShareToken } from '@/services/projects';
import type { Board, Character, Project, Relationship, PresenceMember, ProjectBundle } from '@/types/db';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { useProjectRealtime } from '@/hooks/use-project-realtime';
import { CharacterNode, type CharacterNodeData } from '@/components/project/character-node';
import { PresenceStrip } from '@/components/project/presence-strip';
import { BoardDialog } from '@/components/project/board-dialog';
import { CharacterFormDialog } from '@/components/project/character-form-dialog';
import { CharacterDetailsModal } from '@/components/project/character-details-modal';
import { RelationshipDialog } from '@/components/project/relationship-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { LoadingState } from '@/components/shared/loading-state';

interface ProjectWorkspaceProps {
  initialBundle: ProjectBundle;
  currentUser: PresenceMember | null;
  readOnly?: boolean;
}

function mapCharactersToNodes(characters: Character[], onOpen: (character: Character) => void, readOnly: boolean): Node<CharacterNodeData>[] {
  return characters.map((character) => ({
    id: character.id,
    type: 'character',
    position: { x: character.x_position, y: character.y_position },
    data: {
      character,
      readOnly,
      onOpen
    }
  }));
}

function mapRelationshipsToEdges(relationships: Relationship[]): Edge[] {
  return relationships.map((relationship) => ({
    id: relationship.id,
    source: relationship.source_character_id,
    target: relationship.target_character_id,
    animated: relationship.relationship_type === 'friend' || relationship.relationship_type === 'lover',
    style: {
      stroke: relationshipTheme[relationship.relationship_type].color,
      strokeWidth: 2.5,
      filter: `drop-shadow(0 0 10px ${relationshipTheme[relationship.relationship_type].glow})`
    },
    label: relationshipTheme[relationship.relationship_type].label,
    labelStyle: {
      fill: '#ffffff',
      fontWeight: 700,
      fontSize: 12
    },
    labelBgPadding: [8, 4],
    labelBgBorderRadius: 14,
    labelBgStyle: (() => {
      const hex = relationshipTheme[relationship.relationship_type].color.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      // semi-transparent background based on relationship color (a bit stronger)
      const bg = `rgba(${r}, ${g}, ${b}, 0.28)`;
      // force white label text for readability
      const textColor = '#ffffff';
      return { fill: bg };
    })()
  }));
}

function uniqueById<T extends { id: string }>(items: T[]) {
  return Array.from(new Map(items.map((item) => [item.id, item])).values());
}

const nodeTypes = {
  character: CharacterNode
};

export function ProjectWorkspace({ initialBundle, currentUser, readOnly = false }: ProjectWorkspaceProps) {
  const [project, setProject] = useState<Project>(initialBundle.project);
  const [boards, setBoards] = useState<Board[]>(initialBundle.boards);
  const [characters, setCharacters] = useState<Character[]>(initialBundle.characters);
  const [relationships, setRelationships] = useState<Relationship[]>(initialBundle.relationships);
  const [activeBoardId, setActiveBoardId] = useState(initialBundle.boards[0]?.id ?? '');
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [boardDialogOpen, setBoardDialogOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);
  const [characterDialogOpen, setCharacterDialogOpen] = useState(false);
  const [editingCharacter, setEditingCharacter] = useState<Character | null>(null);
  const [relationshipDialogOpen, setRelationshipDialogOpen] = useState(false);
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(null);
  const [nodes, setNodes] = useState<Node<CharacterNodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [loading, setLoading] = useState(false);

  const supabase = useMemo(() => createBrowserSupabaseClient(), []);
  const activeBoard = boards.find((board) => board.id === activeBoardId) ?? boards[0] ?? null;
  const boardCharacters = useMemo(() => characters.filter((character) => character.board_id === activeBoard?.id), [activeBoard?.id, characters]);
  const boardRelationships = useMemo(() => relationships.filter((relationship) => relationship.board_id === activeBoard?.id), [activeBoard?.id, relationships]);

  const refreshProject = useCallback(async () => {
    const projectResult = await supabase.from('projects').select('*').eq('id', project.id).single();
    const boardsResult = await supabase.from('boards').select('*').eq('project_id', project.id).order('created_at', { ascending: true });
    const latestBoards = boardsResult.data ?? [];
    const boardIds = latestBoards.map((board) => board.id);

    const [charactersResult, relationshipsResult] = boardIds.length
      ? await Promise.all([
          supabase.from('characters').select('*').in('board_id', boardIds).order('created_at', { ascending: true }),
          supabase.from('relationships').select('*').in('board_id', boardIds).order('created_at', { ascending: true })
        ])
      : [{ data: [], error: null }, { data: [], error: null }];

    if (projectResult.data) {
      setProject(projectResult.data);
    }
    setBoards(uniqueById(latestBoards));
    setCharacters(uniqueById(charactersResult.data ?? []));
    setRelationships(uniqueById(relationshipsResult.data ?? []));

    setActiveBoardId((current) => (latestBoards.some((board) => board.id === current) ? current : latestBoards[0]?.id ?? ''));
  }, [project.id, supabase]);

  const handleBoardSaved = useCallback((savedBoard: Board) => {
    setBoards((currentBoards) => {
      const exists = currentBoards.some((board) => board.id === savedBoard.id);
      if (exists) {
        return currentBoards.map((board) => (board.id === savedBoard.id ? savedBoard : board));
      }

      return [...currentBoards, savedBoard].sort((left, right) => left.created_at.localeCompare(right.created_at));
    });
    setActiveBoardId(savedBoard.id);
    void refreshProject();
  }, [refreshProject]);

  const handleBoardDelete = useCallback(async (board: Board) => {
    const confirmed = window.confirm(`Delete board "${board.name}"? This will remove its characters and relationships too.`);
    if (!confirmed) {
      return;
    }

    await deleteBoard(board.id);
    setBoards((currentBoards) => currentBoards.filter((item) => item.id !== board.id));
    setCharacters((currentCharacters) => currentCharacters.filter((character) => character.board_id !== board.id));
    setRelationships((currentRelationships) => currentRelationships.filter((relationship) => relationship.board_id !== board.id));

    setActiveBoardId((currentActiveId) => {
      if (currentActiveId !== board.id) {
        return currentActiveId;
      }

      const remainingBoards = boards.filter((item) => item.id !== board.id);
      return remainingBoards[0]?.id ?? '';
    });

    if (editingBoard?.id === board.id) {
      setEditingBoard(null);
      setBoardDialogOpen(false);
    }

    if (activeBoardId === board.id) {
      setSelectedCharacter(null);
    }

    toast.success('Board deleted');
    void refreshProject();
  }, [activeBoardId, boards, editingBoard, refreshProject]);

  const handleRefreshProject = useCallback(() => {
    void refreshProject();
  }, [refreshProject]);

  const debouncedSavePosition = useDebouncedCallback(async (characterId: string, x: number, y: number) => {
    try {
      await moveCharacter({ id: characterId, x, y });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save position');
    }
  }, 250);

  const activeUser = currentUser;
  const { presence } = useProjectRealtime({
    projectId: project.id,
    boardId: activeBoardId,
    activeUser,
    onRefresh: handleRefreshProject
  });

  useEffect(() => {
    const newNodes = mapCharactersToNodes(boardCharacters, setSelectedCharacter, readOnly);
    const nodeIdCounts = newNodes.reduce<Record<string, number>>((acc, n) => {
      acc[n.id] = (acc[n.id] || 0) + 1;
      return acc;
    }, {});
    const dupNodeIds = Object.keys(nodeIdCounts).filter((id) => nodeIdCounts[id] > 1);
    if (dupNodeIds.length) {
      // eslint-disable-next-line no-console
      console.warn('Detected duplicate node ids:', dupNodeIds);
    }
    const dedupedNodes = Array.from(new Map(newNodes.map((n) => [n.id, n])).values());
    setNodes(dedupedNodes);
    setEdges(() => {
      const newEdges = mapRelationshipsToEdges(boardRelationships);
      const edgeIdCounts = newEdges.reduce<Record<string, number>>((acc, e) => {
        acc[e.id] = (acc[e.id] || 0) + 1;
        return acc;
      }, {});
      const dupEdgeIds = Object.keys(edgeIdCounts).filter((id) => edgeIdCounts[id] > 1);
      if (dupEdgeIds.length) {
        // eslint-disable-next-line no-console
        console.warn('Detected duplicate edge ids:', dupEdgeIds);
      }
      return Array.from(new Map(newEdges.map((e) => [e.id, e])).values());
    });
  }, [boardCharacters, boardRelationships, readOnly]);

  useEffect(() => {
    setBoards(uniqueById(initialBundle.boards));
    setCharacters(uniqueById(initialBundle.characters));
    setRelationships(uniqueById(initialBundle.relationships));
    setProject(initialBundle.project);
    setActiveBoardId(uniqueById(initialBundle.boards)[0]?.id ?? '');
  }, [initialBundle]);

  const selectedBoard = activeBoard ?? boards[0] ?? null;

  const handleCharacterCreate = useCallback(async (values: any) => {
    if (!selectedBoard) {
      throw new Error('Pick a board first');
    }

    const created = await createCharacter(selectedBoard.id, values);

    if (values.linkedCharacterIds?.length) {
      await Promise.all(values.linkedCharacterIds.map((targetCharacterId: string) => createRelationship(selectedBoard.id, {
        sourceCharacterId: created.id,
        targetCharacterId,
        relationshipType: values.relationshipType
      })));
    }

    await refreshProject();
    setSelectedCharacter(created);
  }, [refreshProject, selectedBoard]);

  const handleCharacterUpdate = useCallback(async (values: any) => {
    if (!editingCharacter) {
      return;
    }

    await updateCharacter({ ...values, id: editingCharacter.id });
    await refreshProject();
  }, [editingCharacter, refreshProject]);

  const handleNodeDrag = useCallback((_: unknown, node: Node<CharacterNodeData>) => {
    setNodes((currentNodes) => currentNodes.map((entry) => (entry.id === node.id ? { ...entry, position: node.position } : entry)));
    debouncedSavePosition(node.id, node.position.x, node.position.y);
  }, [debouncedSavePosition]);

  const handleConnect = useCallback((connection: Connection) => {
    if (readOnly) {
      return;
    }

    setPendingConnection(connection);
    setRelationshipDialogOpen(true);
  }, [readOnly]);

  const handleRelationshipCreate = useCallback(async (relationshipType: any) => {
    if (!selectedBoard || !pendingConnection?.source || !pendingConnection?.target) {
      return;
    }

    await createRelationship(selectedBoard.id, {
      sourceCharacterId: pendingConnection.source,
      targetCharacterId: pendingConnection.target,
      relationshipType
    });
    await refreshProject();
  }, [pendingConnection, refreshProject, selectedBoard]);

  const handleShareProject = useCallback(async () => {
    const updatedProject = project.share_token ? project : await ensureShareToken(project.id);
    const shareUrl = `${window.location.origin}/share/${updatedProject.share_token ?? project.id}`;

    await navigator.clipboard.writeText(shareUrl);
    setProject(updatedProject);
    toast.success('Share link copied');
  }, [project]);

  const handleCreateBoard = useCallback(async () => {
    setEditingBoard(null);
    setBoardDialogOpen(true);
  }, []);

  const handleAddCharacter = useCallback(() => {
    if (!selectedBoard) {
      toast.error('Create or select a board first');
      return;
    }

    setEditingCharacter(null);
    setCharacterDialogOpen(true);
  }, [selectedBoard]);

  const handleNodeOpen = useCallback((character: Character) => {
    setSelectedCharacter(character);
  }, []);

  const currentEditingMembers = presence.length ? presence : currentUser ? [currentUser] : [];
  const uniqueEditingMembers = useMemo(() => {
    const map = new Map<string, PresenceMember>();
    (presence.length ? presence : currentUser ? [currentUser] : []).forEach((m) => map.set(m.user_id, m));
    return Array.from(map.values());
  }, [presence, currentUser]);

  return (
    <div className="grid min-h-[calc(100vh-7rem)] gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="rounded-[32px] border border-white/10 bg-white/6 p-4 shadow-glow backdrop-blur-xl">
        <div className="space-y-4">
          <div className="rounded-[24px] border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-white/45">Project</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">{project.name}</h1>
            <p className="mt-2 text-sm text-white/58">{readOnly ? 'Viewing in share mode.' : 'Live collaboration and visual character mapping.'}</p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleCreateBoard} disabled={readOnly}>
              <Plus className="h-4 w-4" />
              Board
            </Button>
            <Button variant="secondary" size="sm" onClick={handleShareProject}>
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-white/45">Boards</h2>
              <Badge variant="subtle">{boards.length}</Badge>
            </div>
            <div className="space-y-2">
              {boards.map((board) => (
                <div
                  key={board.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveBoardId(board.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setActiveBoardId(board.id);
                    }
                  }}
                  className={`w-full rounded-[20px] border px-4 py-3 text-left transition ${activeBoardId === board.id ? 'border-white/24 bg-white/12' : 'border-white/10 bg-white/5 hover:bg-white/8'}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-white">{board.name}</span>
                    {!readOnly ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setEditingBoard(board);
                            setBoardDialogOpen(true);
                          }}
                          className="rounded-full border border-white/10 p-1.5 text-white/65 hover:bg-white/8"
                          aria-label="Rename board"
                        >
                          <WandSparkles className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async (event) => {
                            event.stopPropagation();
                            await handleBoardDelete(board);
                          }}
                          className="rounded-full border border-red-400/25 p-1.5 text-red-200 hover:bg-red-400/15 hover:text-red-100"
                          aria-label="Delete board"
                        >
                          <span className="text-[11px] font-bold leading-none">×</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-white/45">Presence</h2>
              <Badge variant="subtle">{currentEditingMembers.length} online</Badge>
            </div>
            <PresenceStrip members={currentEditingMembers} />
          </div>

          <Separator />

          <div className="space-y-3 text-sm text-white/58">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              <span>Drag handles to connect characters.</span>
            </div>
            <div className="flex items-center gap-2">
              <Copy className="h-4 w-4" />
              <span>Share link is copied locally for the demo.</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-h-[70vh] overflow-hidden rounded-[32px] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_35%),linear-gradient(180deg,rgba(15,17,28,0.96),rgba(7,8,12,0.98))] shadow-glow">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-white/42">Active board</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">{selectedBoard?.name ?? defaultBoardName}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleAddCharacter} disabled={readOnly || !selectedBoard}>
              <Plus className="h-4 w-4" />
              Character
            </Button>
          </div>
        </div>

        <div className="h-[calc(100%-73px)] min-h-[540px]">
          {loading ? <LoadingState /> : null}
          {selectedBoard ? (
            <ReactFlowProvider>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={(changes) => setNodes((currentNodes) => applyNodeChanges(changes, currentNodes))}
                onNodeClick={(_, node) => setSelectedCharacter(node.data.character)}
                onNodeDrag={handleNodeDrag}
                onConnect={handleConnect}
                nodeTypes={nodeTypes}
                fitView
                className="h-full"
                panOnScroll
                zoomOnScroll
                nodesDraggable={!readOnly}
                nodesConnectable={!readOnly}
                elementsSelectable={!readOnly}
              >
                {/* <MiniMap zoomable pannable className="!bg-ink-900/90 !text-white" /> */}
                <Controls className="!border-white/10 !bg-ink-900/90 !text-white" />
                <Background gap={18} color="rgba(255,255,255,0.06)" />
              </ReactFlow>
            </ReactFlowProvider>
          ) : (
            <div className="p-6">
              <EmptyState
                title="Create a board to begin"
                description="Add the In Short board or introduce a new act to start mapping the story."
                actionLabel={readOnly ? undefined : 'Create board'}
                actionContent={readOnly ? null : <Button onClick={handleCreateBoard}>Create board</Button>}
              />
            </div>
          )}
        </div>
      </main>

      <BoardDialog
        open={boardDialogOpen}
        onOpenChange={setBoardDialogOpen}
        projectId={project.id}
        board={editingBoard}
        onSaved={handleBoardSaved}
      />

      <CharacterFormDialog
        open={characterDialogOpen}
        onOpenChange={setCharacterDialogOpen}
        title={editingCharacter ? 'Edit character' : 'Add character'}
        description={editingCharacter ? 'Refine the character details.' : 'Create a new card and connect it to the board.'}
        boardCharacters={boardCharacters}
        mode={editingCharacter ? 'edit' : 'create'}
        character={editingCharacter}
        onSubmit={editingCharacter ? handleCharacterUpdate : handleCharacterCreate}
      />

      <CharacterDetailsModal
        open={Boolean(selectedCharacter)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedCharacter(null);
          }
        }}
        character={selectedCharacter}
        relationships={relationships}
        boardCharacters={boardCharacters}
        onEdit={(character) => {
          setEditingCharacter(character);
          setCharacterDialogOpen(true);
          setSelectedCharacter(null);
        }}
        onDelete={async (character) => {
          await deleteCharacter(character.id);
          setSelectedCharacter(null);
          toast.success('Character deleted');
          await refreshProject();
        }}
        readOnly={readOnly}
      />

      <RelationshipDialog
        open={relationshipDialogOpen}
        onOpenChange={(open) => {
          setRelationshipDialogOpen(open);
          if (!open) {
            setPendingConnection(null);
          }
        }}
        sourceName={boardCharacters.find((character) => character.id === pendingConnection?.source)?.name}
        targetName={boardCharacters.find((character) => character.id === pendingConnection?.target)?.name}
        onSubmit={handleRelationshipCreate}
      />
    </div>
  );
}