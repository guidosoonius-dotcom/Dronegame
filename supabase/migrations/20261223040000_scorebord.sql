-- Het scorebord van Rakelings.
-- Alles staat in het schema `prive`, dat de API niet laat zien. De browser kan alleen de vijf functies onderaan aanroepen.
-- Een speler is een willekeurige sleutel op zijn toestel; hier staat alleen de hash. Geen e-mail, geen wachtwoord.

create schema if not exists prive;
revoke all on schema prive from public, anon, authenticated;

-- Een toestel dat het bord gebruikt. `vanaf` is een tegoed aan vliegtijd: je kunt nooit meer vliegtijd melden dan er echt verstreken is.
create table prive.toestel (
  sleutel bytea primary key,
  vanaf timestamptz not null default now(),
  laatst timestamptz not null default now()
);
create index toestel_laatst on prive.toestel (laatst);

create table prive.speler (
  sleutel bytea primary key references prive.toestel on delete cascade,
  naam text not null check (char_length(naam) between 1 and 16),
  verborgen boolean not null default false, -- zet op true om iemand van het bord te halen
  sinds timestamptz not null default now()
);

-- Per speler, route, soort en week één regel: de beste. `waarde` is het aantal punten van een take, of de racetijd in milliseconden.
create table prive.score (
  sleutel bytea not null references prive.speler on delete cascade,
  baan text not null check (baan in ('gracht', 'haven', 'stegen')),
  soort text not null check (soort in ('take', 'race')),
  week date not null,
  waarde integer not null check (waarde > 0),
  op timestamptz not null default now(),
  primary key (sleutel, baan, soort, week)
);
create index score_bord on prive.score (baan, soort, week);

-- Hooguit zoveel aanvragen per uur per aansluiting. Het adres staat er alleen als hash met een geheim getal, en is na een paar uur weg.
create table prive.druk (wie bytea, soort text, uur timestamptz, aantal integer not null default 1, primary key (wie, soort, uur));
create table prive.geheim (id boolean primary key default true check (id), zout uuid not null default gen_random_uuid());
insert into prive.geheim default values;

-- Woorden die niet in een naam mogen. `heel`: alleen als los woord, anders ook midden in een naam.
create table prive.woord (woord text primary key, heel boolean not null default false);

alter table prive.toestel enable row level security;
alter table prive.speler enable row level security;
alter table prive.score enable row level security;
alter table prive.druk enable row level security;
alter table prive.geheim enable row level security;
alter table prive.woord enable row level security;

create function prive.hash(p_sleutel text) returns bytea language sql immutable set search_path = '' as $$
  select case when p_sleutel ~ '^[0-9a-f]{32,64}$' then sha256(convert_to(p_sleutel, 'UTF8')) end
$$;

create function prive.deze_week() returns date language sql stable set search_path = '' as $$
  select date_trunc('week', now() at time zone 'Europe/Amsterdam')::date
$$;

-- Telt een aanvraag en zegt of het er te veel zijn.
create function prive.te_druk(p_soort text, p_max integer) returns boolean language plpgsql security definer set search_path = '' as $$
declare
  kop json := nullif(current_setting('request.headers', true), '')::json;
  adres text := coalesce(kop ->> 'cf-connecting-ip', split_part(kop ->> 'x-forwarded-for', ',', 1), 'onbekend');
  n integer;
begin
  insert into prive.druk as d (wie, soort, uur)
    select sha256(convert_to(adres || g.zout::text, 'UTF8')), p_soort, date_trunc('hour', now()) from prive.geheim g
    on conflict (wie, soort, uur) do update set aantal = d.aantal + 1 returning aantal into n;
  if n = 1 then
    delete from prive.druk where uur < now() - interval '3 hours';
    delete from prive.toestel t where t.laatst < now() - interval '2 days' and not exists (select 1 from prive.speler s where s.sleutel = t.sleutel);
    delete from prive.toestel where laatst < now() - interval '1 year'; -- wie een jaar niet vloog, wordt vergeten
  end if;
  return n > p_max;
end $$;

-- Een nette naam, of null. Letters en cijfers uit elke taal, met een spatie, punt, streepje of apostrof ertussen.
create function prive.nette_naam(p_naam text) returns text language plpgsql stable set search_path = '' as $$
declare
  n text := btrim(regexp_replace(normalize(coalesce(p_naam, ''), NFC), '\s+', ' ', 'g'));
  plat text;
begin
  if char_length(n) not between 1 and 16 or n !~ '^[[:alnum:]]([[:alnum:] .''’-]*[[:alnum:].])?$' then return null; end if;
  plat := translate(lower(normalize(n, NFKD)), '01345789@', 'oleasbbga');
  plat := regexp_replace(plat, '[^a-z ]', '', 'g');
  if exists (select 1 from prive.woord w where case when w.heel then plat ~ ('(^| )' || w.woord || '( |$)') else strpos(replace(plat, ' ', ''), w.woord) > 0 end) then return null; end if;
  return n;
end $$;

-- ---- wat de browser mag aanroepen

-- Meldt dat dit toestel gaat vliegen. Vanaf nu loopt het tegoed aan vliegtijd op.
create function public.begin_vlucht(p_sleutel text) returns boolean language plpgsql security definer set search_path = '' as $$
declare h bytea := prive.hash(p_sleutel);
begin
  if h is null or prive.te_druk('begin', 120) then return false; end if;
  insert into prive.toestel (sleutel) values (h) on conflict (sleutel) do update set laatst = now();
  return true;
end $$;

-- Meldt een take of een race. `p_delen` zijn de punten per onderdeel van een take, waarmee we narekenen of het kan.
create function public.meld_score(p_sleutel text, p_naam text, p_baan text, p_soort text, p_waarde integer, p_duur double precision, p_delen jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h bytea := prive.hash(p_sleutel); n text := prive.nette_naam(p_naam); w date := prive.deze_week();
  tegoed timestamptz; oud integer; beter boolean;
  -- de ronde in meters; harder dan 20 meter per seconde kan het toestel niet
  ronde double precision := case p_baan when 'gracht' then 781 when 'haven' then 692 when 'stegen' then 604 end;
  m double precision; rakel double precision; kader double precision; doorgang double precision; slot double precision; bonus double precision;
begin
  if h is null or ronde is null or p_soort not in ('take', 'race') or p_waarde is null or p_duur is null or not (p_duur between 5 and 900) then return '{"ok":false,"fout":"waarde"}'; end if;
  if prive.te_druk('meld', 400) then return '{"ok":false,"fout":"druk"}'; end if;
  if n is null then return '{"ok":false,"fout":"naam"}'; end if;

  if p_soort = 'race' then
    if p_waarde < ronde / 20.0 * 1000 * 0.85 or p_waarde < p_duur * 1000 - 100 then return '{"ok":false,"fout":"waarde"}'; end if;
  else
    begin
      m := (p_delen ->> 'meters')::float8; rakel := (p_delen ->> 'rakel')::float8; kader := (p_delen ->> 'kader')::float8;
      doorgang := (p_delen ->> 'doorgang')::float8; slot := (p_delen ->> 'slot')::float8; bonus := (p_delen ->> 'bonus')::float8;
    exception when others then return '{"ok":false,"fout":"waarde"}'; end;
    if m is null or rakel is null or kader is null or doorgang is null or slot is null or bonus is null
      or least(m, rakel, kader, doorgang, slot, bonus) < 0
      or p_duur > 75.5 or m > p_duur * 20.5 -- één accu, en niet harder dan het toestel kan
      or rakel > m * 40 -- hooguit 8 punten per meter, keer 5
      or kader > 14 * 1250 or slot > 2500 or bonus not in (0, 500, 1000, 1500)
      or doorgang > (m / 12 + 2) * 2500 -- elke doorgang ligt in een ander vak van 12 meter
      or abs(p_waarde - (rakel + kader + doorgang + slot + bonus)) > 5
    then return '{"ok":false,"fout":"waarde"}'; end if;
  end if;

  select t.vanaf into tegoed from prive.toestel t where t.sleutel = h for update;
  if tegoed is null or now() - greatest(tegoed, now() - interval '1 hour') < make_interval(secs => p_duur - 3) then return '{"ok":false,"fout":"tijd"}'; end if;
  update prive.toestel set vanaf = greatest(tegoed, now() - interval '1 hour') + make_interval(secs => p_duur), laatst = now() where sleutel = h;

  insert into prive.speler as s (sleutel, naam) values (h, n) on conflict (sleutel) do update set naam = excluded.naam where s.naam <> excluded.naam;
  select case p_soort when 'take' then max(s.waarde) else min(s.waarde) end into oud from prive.score s where s.sleutel = h and s.baan = p_baan and s.soort = p_soort;
  beter := oud is null or case p_soort when 'take' then p_waarde > oud else p_waarde < oud end;
  insert into prive.score as s (sleutel, baan, soort, week, waarde) values (h, p_baan, p_soort, w, p_waarde)
    on conflict (sleutel, baan, soort, week) do update set waarde = excluded.waarde, op = now()
    where case p_soort when 'take' then excluded.waarde > s.waarde else excluded.waarde < s.waarde end;
  return jsonb_build_object('ok', true, 'beter', beter, 'week', prive.plek(h, p_baan, p_soort, w), 'altijd', prive.plek(h, p_baan, p_soort, null));
end $$;

-- De stand van één bord: iedereen met zijn beste waarde, de beste eerst. Zonder week telt alles mee.
create function prive.stand(p_baan text, p_soort text, p_week date)
returns table (sleutel bytea, naam text, waarde integer, plek bigint) language sql stable set search_path = '' as $$
  select b.sleutel, p.naam, b.waarde, rank() over (order by case p_soort when 'take' then -b.waarde else b.waarde end)
  from (select s.sleutel, case p_soort when 'take' then max(s.waarde) else min(s.waarde) end as waarde
        from prive.score s where s.baan = p_baan and s.soort = p_soort and (p_week is null or s.week = p_week) group by s.sleutel) b
  join prive.speler p on p.sleutel = b.sleutel and not p.verborgen
$$;

create function prive.plek(p_hash bytea, p_baan text, p_soort text, p_week date) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('plek', s.plek, 'waarde', s.waarde) from prive.stand(p_baan, p_soort, p_week) s where s.sleutel = p_hash
$$;

create function public.lees_bord(p_baan text, p_soort text, p_week boolean default true, p_sleutel text default null)
returns jsonb language sql stable security definer set search_path = '' as $$
  with alles as (select * from prive.stand(p_baan, p_soort, case when p_week then prive.deze_week() end)),
  top as (select * from alles order by plek, naam limit 50)
  select jsonb_build_object(
    'rijen', coalesce((select jsonb_agg(jsonb_build_object('plek', plek, 'naam', naam, 'waarde', waarde, 'jij', sleutel is not distinct from prive.hash(p_sleutel)) order by plek, naam) from top), '[]'::jsonb),
    'jij', (select jsonb_build_object('plek', plek, 'waarde', waarde) from alles where sleutel = prive.hash(p_sleutel)),
    'aantal', (select count(*) from alles))
$$;

create function public.noem_speler(p_sleutel text, p_naam text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare h bytea := prive.hash(p_sleutel); n text := prive.nette_naam(p_naam);
begin
  if h is null or prive.te_druk('meld', 400) then return '{"ok":false,"fout":"druk"}'; end if;
  if n is null then return '{"ok":false,"fout":"naam"}'; end if;
  update prive.speler set naam = n where sleutel = h;
  return jsonb_build_object('ok', true, 'naam', n);
end $$;

-- Haalt je naam en al je scores weg.
create function public.wis_speler(p_sleutel text) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from prive.toestel where sleutel = prive.hash(p_sleutel);
  return true;
end $$;

revoke execute on all functions in schema prive from public, anon, authenticated;
revoke execute on function public.begin_vlucht(text), public.meld_score(text, text, text, text, integer, double precision, jsonb), public.lees_bord(text, text, boolean, text), public.noem_speler(text, text), public.wis_speler(text) from public, authenticated;
grant execute on function public.begin_vlucht(text), public.meld_score(text, text, text, text, integer, double precision, jsonb), public.lees_bord(text, text, boolean, text), public.noem_speler(text, text), public.wis_speler(text) to anon;
