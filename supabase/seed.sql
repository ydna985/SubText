insert into public.profiles (id, name, phone)
values ('11111111-1111-1111-1111-111111111111', 'Avery Stone', '+1 555 0100')
on conflict (id) do update set name = excluded.name, phone = excluded.phone;

insert into public.projects (id, name, owner_id, share_token)
values ('22222222-2222-2222-2222-222222222222', 'Romeo Rehearsal', '11111111-1111-1111-1111-111111111111', 'subtext-demo-token')
on conflict (id) do update set name = excluded.name, owner_id = excluded.owner_id, share_token = excluded.share_token;

insert into public.boards (id, project_id, name)
values
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 'In Short'),
  ('44444444-4444-4444-4444-444444444444', '22222222-2222-2222-2222-222222222222', 'Act 1')
on conflict (id) do update set project_id = excluded.project_id, name = excluded.name;

insert into public.characters (id, board_id, name, description, objective, emotion, x_position, y_position)
values
  ('55555555-5555-5555-5555-555555555555', '33333333-3333-3333-3333-333333333333', 'Juliet', 'Young, impulsive, and deeply observant.', 'Protect the truth of her feelings', 'Vulnerable', 180, 120),
  ('66666666-6666-6666-6666-666666666666', '33333333-3333-3333-3333-333333333333', 'Romeo', 'Romantic and reactive, searching for connection.', 'Win Juliet without breaking the world', 'Hopeful', 520, 220),
  ('77777777-7777-7777-7777-777777777777', '33333333-3333-3333-3333-333333333333', 'Mercutio', 'Fast-talking and masking pain with wit.', 'Keep the energy alive', 'Deflecting', 360, 420)
on conflict (id) do update set board_id = excluded.board_id, name = excluded.name, description = excluded.description, objective = excluded.objective, emotion = excluded.emotion, x_position = excluded.x_position, y_position = excluded.y_position;

insert into public.relationships (id, board_id, source_character_id, target_character_id, relationship_type)
values
  ('88888888-8888-8888-8888-888888888888', '33333333-3333-3333-3333-333333333333', '55555555-5555-5555-5555-555555555555', '66666666-6666-6666-6666-666666666666', 'lover'),
  ('99999999-9999-9999-9999-999999999999', '33333333-3333-3333-3333-333333333333', '77777777-7777-7777-7777-777777777777', '66666666-6666-6666-6666-666666666666', 'friend')
on conflict (id) do update set board_id = excluded.board_id, source_character_id = excluded.source_character_id, target_character_id = excluded.target_character_id, relationship_type = excluded.relationship_type;