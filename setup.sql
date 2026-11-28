-- 1) الجداول
create table if not exists subjects (id text primary key, name text not null, position bigint default 0);
create table if not exists people (
  id text primary key, subject_id text not null references subjects(id) on delete cascade,
  name text not null, grp text default '', avatar text default 'boy', position bigint default 0);
create table if not exists tasks (
  id text primary key, person_id text not null references people(id) on delete cascade,
  text text not null, urgent boolean default false, position bigint default 0);

-- 2) الصلاحيات: القراءة للجميع، والتعديل لمن سجل دخوله فقط
alter table subjects enable row level security;
alter table people enable row level security;
alter table tasks enable row level security;
do $$ declare t text; begin
  foreach t in array array['subjects','people','tasks'] loop
    execute format('create policy "read %1$s" on %1$s for select using (true)', t);
    execute format('create policy "write %1$s" on %1$s for all to authenticated using (true) with check (true)', t);
  end loop; end $$;

-- 3) التحديث اللحظي
alter publication supabase_realtime add table subjects, people, tasks;

-- 4) البيانات الأصلية من ملف العرض
insert into subjects values ('s1','اللغة الإنجليزية',0) on conflict do nothing;
insert into people values ('p1R','s1','أحمد إسماعيل','M1 - M3','boy',0) on conflict do nothing;
insert into tasks values ('t1R0','p1R','الحصة ال16 أ. رودينا هتصورها بتاريخ 25-11',false,0) on conflict do nothing;
insert into tasks values ('t1R1','p1R','الحصة ال16 أ. أبانوب هيصورها بتاريخ 25-11',false,1) on conflict do nothing;
insert into tasks values ('t1R2','p1R','الحصة ال17 أ. أبانوب هيصورها بتاريخ 29-11',false,2) on conflict do nothing;
insert into tasks values ('t1R3','p1R','الحصة ال18 أ. أبانوب هيصورها بتاريخ 29 -11',true,3) on conflict do nothing;
insert into tasks values ('t1R4','p1R','الحصة ال17 أ. رودينا هتصورها بتاريخ 29-11',true,4) on conflict do nothing;
insert into people values ('p1L','s1','إسراء عصام','M2','girl',1) on conflict do nothing;
insert into tasks values ('t1L0','p1L','الحصة ال16 أ. أبانوب هيصورها بتاريخ 25-11',false,0) on conflict do nothing;
insert into tasks values ('t1L1','p1L','الحصة ال17 أ. أبانوب هيصورها بتاريخ 27-11',false,1) on conflict do nothing;
insert into tasks values ('t1L2','p1L','الحصة ال18 أ. أبانوب هيصورها بتاريخ 27-11',true,2) on conflict do nothing;
insert into subjects values ('s2','اللغة العربية',1) on conflict do nothing;
insert into people values ('p2R','s2','إبراهيم أحمد','M2 - M3','boy',0) on conflict do nothing;
insert into tasks values ('t2R0','p2R','الحصة ال11 أ. محمد إسماعيل هيصورها بتاريخ 25-11',false,0) on conflict do nothing;
insert into tasks values ('t2R1','p2R','الحصة ال11 أ.عبد الله يسري هيصورها بتاريخ 25-11',false,1) on conflict do nothing;
insert into tasks values ('t2R2','p2R','مواطن الجمال أ.عبد الله يسري هيصورها بتاريخ 28-11',false,2) on conflict do nothing;
insert into tasks values ('t2R3','p2R','الحصة ال11 أ.عبد الله يسري هيصورها بتاريخ 28-11',false,3) on conflict do nothing;
insert into people values ('p2L','s2','يوسف وجدي','M1','boy',1) on conflict do nothing;
insert into tasks values ('t2L0','p2L','الحصة ال11 أ.عبد الله يسري واقفة مونتاج',false,0) on conflict do nothing;
insert into tasks values ('t2L1','p2L','الحصة ال11 أ.محمد إماعيل هيصورها بتاريخ 26-11',false,1) on conflict do nothing;
insert into subjects values ('s3','علوم',2) on conflict do nothing;
insert into people values ('p3R','s3','إيمان مؤمن','M1 - M3','girl',0) on conflict do nothing;
insert into tasks values ('t3R0','p3R','الحصة ال11 أ. محمد ياسر هيصورها بتاريخ 25-11',false,0) on conflict do nothing;
insert into tasks values ('t3R1','p3R','الحصة ال12 أ.مسلم هيصورها بتاريخ 26-11',false,1) on conflict do nothing;
insert into tasks values ('t3R2','p3R','الحصة ال12 أ.محمد ياسر هيصورها بتاريخ 29-11',false,2) on conflict do nothing;
insert into tasks values ('t3R3','p3R','تمارين منتصف المنهج أ.مسلم هيصورها بتاريخ 25-11',false,3) on conflict do nothing;
insert into tasks values ('t3R4','p3R','الحصة ال13 هيصورها بتاريخ 30-11',true,4) on conflict do nothing;
insert into tasks values ('t3R5','p3R','امتحان الحصة ال14',true,5) on conflict do nothing;
insert into people values ('p3L','s3','مريم يوسف','M2','girl',1) on conflict do nothing;
insert into tasks values ('t3L0','p3L','واجب الحصة ال14',false,0) on conflict do nothing;
insert into subjects values ('s4','Science',3) on conflict do nothing;
insert into people values ('p4R','s4','سمر إيهاب','M1 - M3','girl',0) on conflict do nothing;
insert into tasks values ('t4R0','p4R','الحصة ال11 أ. محمد ياسر هيصورها بتاريخ 25-11',false,0) on conflict do nothing;
insert into tasks values ('t4R1','p4R','الحصة ال12 أ.مسلم هيصورها بتاريخ 26-11',false,1) on conflict do nothing;
insert into tasks values ('t4R2','p4R','الحصة ال12 أ.محمد ياسر هيصورها بتاريخ 29-11',false,2) on conflict do nothing;
insert into tasks values ('t4R3','p4R','الحصة ال13 هيصورها بتاريخ 30-11',true,3) on conflict do nothing;
insert into tasks values ('t4R4','p4R','امتحان الحصة ال14',true,4) on conflict do nothing;
insert into people values ('p4L','s4','فيرينا','M2','girl',1) on conflict do nothing;
insert into tasks values ('t4L0','p4L','واجب الحصة ال14',false,0) on conflict do nothing;
insert into subjects values ('s5','دراسات',4) on conflict do nothing;
insert into people values ('p5R','s5','كريم السجان','M2 - M3','boy',0) on conflict do nothing;
insert into tasks values ('t5R0','p5R','الحصة ال11 أ. قطب هيصورها بتاريخ 27-11',false,0) on conflict do nothing;
insert into tasks values ('t5R1','p5R','واجب وأهم أفكار الحصة ال11 أ.قطب واقفة مونتاج (3ع)',false,1) on conflict do nothing;
insert into people values ('p5L','s5','حسام حمدي','M1','boy',1) on conflict do nothing;
insert into tasks values ('t5L0','p5L','الحصة ال11 واقفة مونتاج',false,0) on conflict do nothing;
