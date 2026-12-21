begin;
-- Owner report for Supabase Table Editor only. Do not grant browser roles access.
create view public.cq_student_progress with (security_invoker = true) as
with latest as (
  select distinct on (user_id,question_id,kind) user_id,question_id,kind,value,
    count(*) over (partition by user_id,question_id,kind) as attempts,
    max(received_at) over (partition by user_id,question_id,kind) as last_activity
  from public.cq_events
  order by user_id,question_id,kind,happened_at desc,received_at desc,event_id desc
), totals as (
  select user_id,
    sum(attempts) filter (where kind='answer') as submissions,
    count(*) filter (where kind='answer') as attempted,
    count(*) filter (where kind='answer' and value) as correct,
    count(*) filter (where kind='bookmark' and value) as saved,
    array_agg(question_id) filter (where kind='answer' and value) as solved,
    max(last_activity) as last_activity
  from latest group by user_id
), lessons(ids) as (values
  (array['J2021-12','J2022-10','J2020-21','J2023-16','J2023-12']),
  (array['J2021-15','J2022-9','J2021-22','J2022-21','J2023-19']),
  (array['J2021-21','J2022-14','J2022-19','J2023-14']),
  (array['J2023-8','J2021-17','J2022-25','J2023-21','J2019-25']),
  (array['J2023-1','J2023-2','J2022-4','J2022-6','J2022-23']),
  (array['J2022-18','J2023-18','J2022-20','J2023-25'])
)
select p.username,coalesce(t.submissions,0)::bigint as submissions,
    coalesce(t.attempted,0) as questions_attempted,coalesce(t.correct,0) as correct,
    round(100.0*t.correct/nullif(t.attempted,0),1) as accuracy_pct,
    (select count(*) from lessons where ids <@ t.solved) as lessons_completed,
    coalesce(t.saved,0) as bookmarks,t.last_activity as last_synced_at,u.id as user_id
from auth.users u left join public.cq_profiles p on p.user_id=u.id
left join totals t on t.user_id=u.id;
revoke all on public.cq_student_progress from public,anon,authenticated;
commit;
