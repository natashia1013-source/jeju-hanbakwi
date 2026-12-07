-- 미리보기의 원본과 지금 행이 다르면 전체 변경을 취소합니다.
create or replace function public.apply_myth_story_changes(p_changes jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  change jsonb;
  current_story public.myth_stories;
  updated_story public.myth_stories;
  story_id text;
  applied integer := 0;
begin
  -- 여러 행을 비교하고 쓰는 동안 수동 편집이 끼어들면 잘못된 합치기가 될 수 있습니다.
  lock table public.myth_stories in share row exclusive mode;

  for change in select value from jsonb_array_elements(p_changes)
  loop
    story_id := change->>'id';
    select * into current_story from public.myth_stories where id = story_id;

    if not found then
      if change->'before' is distinct from 'null'::jsonb then
        raise exception 'myth preview conflict' using errcode = 'P0001';
      end if;
      insert into public.myth_stories
        select * from jsonb_populate_record(null::public.myth_stories, change->'after');
    else
      if to_jsonb(current_story) is distinct from change->'before'
        or ((change->>'keep_id') is not null and not exists (
          select 1 from public.myth_stories where id = change->>'keep_id' and not hidden
        ))
      then
        raise exception 'myth preview conflict' using errcode = 'P0001';
      end if;

      updated_story := jsonb_populate_record(current_story, change->'after');
      update public.myth_stories set
        title = updated_story.title, kind = updated_story.kind, hero = updated_story.hero,
        place = updated_story.place, region = updated_story.region, area = updated_story.area,
        summary = updated_story.summary, story = updated_story.story, keywords = updated_story.keywords,
        sources = updated_story.sources, caution = updated_story.caution,
        sort_order = updated_story.sort_order, hidden = updated_story.hidden
      where id = story_id;
    end if;
    applied := applied + 1;
  end loop;
  return applied;
end;
$$;

revoke all on function public.apply_myth_story_changes(jsonb) from public, anon, authenticated;
grant execute on function public.apply_myth_story_changes(jsonb) to service_role;
notify pgrst, 'reload schema';
