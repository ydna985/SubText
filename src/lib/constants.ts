export const relationshipTypes = ['mentor', 'lover', 'enemy', 'family', 'friend', 'rival'] as const;

export const relationshipTheme = {
  mentor: { label: 'Mentor', color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.35)' },
  lover: { label: 'Lover', color: '#a855f7', glow: 'rgba(168, 85, 247, 0.35)' },
  enemy: { label: 'Enemy', color: '#ef4444', glow: 'rgba(239, 68, 68, 0.35)' },
  family: { label: 'Family', color: '#3b82f6', glow: 'rgba(59, 130, 246, 0.35)' },
  friend: { label: 'Friend', color: '#22c55e', glow: 'rgba(34, 197, 94, 0.35)' },
  rival: { label: 'Rival', color: '#f97316', glow: 'rgba(249, 115, 22, 0.35)' }
} as const;

export const defaultBoardName = 'In Short';

export const boardSuggestions = ['In Short', 'Act 1', 'Act 2', 'Act 3', 'Rehearsal Notes'];