import type { relationshipTypes } from '@/lib/constants';

export type RelationshipType = (typeof relationshipTypes)[number];

export interface Profile {
  id: string;
  name: string;
  phone: string;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  owner_id: string;
  share_token: string | null;
  created_at: string;
}

export interface ProjectMember {
  project_id: string;
  user_id: string;
  role: 'viewer' | 'editor';
  created_at: string;
}

export interface Board {
  id: string;
  project_id: string;
  name: string;
  created_at: string;
}

export interface Character {
  id: string;
  board_id: string;
  name: string;
  description: string | null;
  objective: string | null;
  emotion: string | null;
  x_position: number;
  y_position: number;
  created_at: string;
}

export interface Relationship {
  id: string;
  board_id: string;
  source_character_id: string;
  target_character_id: string;
  relationship_type: RelationshipType;
  created_at: string;
}

export interface ProjectBundle {
  project: Project;
  boards: Board[];
  characters: Character[];
  relationships: Relationship[];
  profiles?: Profile[];
}

export interface PresenceMember {
  user_id: string;
  name: string;
  phone: string;
  online: boolean;
  current_board_id?: string | null;
}