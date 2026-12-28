-- Drie nieuwe routes in Gouda: door de Sint-Jan, langs de Kleiweg en de hofjes, en door de tuinen achter de kerk. Er zijn nu 27 plekken om te filmen in plaats van negentien.
-- `meld_score` is verder gelijk aan de vorige versie en alle scores blijven staan.

alter table prive.score drop constraint score_baan_check;
alter table prive.score add constraint score_baan_check check (baan in ('gracht', 'haven', 'stegen', 'turfmarkt', 'daken', 'chocola', 'sintjan', 'kleiweg', 'groeneweg', 'vinnen', 'laan', 'tuinen', 'snelweg', 'kernen', 'garage', 'kanaalweg', 'oostpoort', 'markt', 'oosteinde', 'oversteek', 'brugweg', 'oranjelaan', 'gouweplein', 'hefbrug', 'wokkels'));

create or replace function public.meld_score(p_sleutel text, p_naam text, p_baan text, p_soort text, p_waarde integer, p_duur double precision, p_delen jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h bytea := prive.hash(p_sleutel); n text := prive.nette_naam(p_naam); w date := prive.deze_week();
  tegoed timestamptz; oud integer; beter boolean;
  -- de ronde in meters; harder dan 20 meter per seconde kan het toestel niet
  ronde double precision := case p_baan when 'gracht' then 781 when 'haven' then 692 when 'stegen' then 604 when 'turfmarkt' then 1070 when 'daken' then 737 when 'chocola' then 752 when 'sintjan' then 432 when 'kleiweg' then 1168 when 'groeneweg' then 512
    when 'vinnen' then 865 when 'laan' then 763 when 'tuinen' then 776 when 'snelweg' then 975 when 'kernen' then 747 when 'garage' then 368
    when 'kanaalweg' then 630 when 'oostpoort' then 1304 when 'markt' then 929 when 'oosteinde' then 806 when 'oversteek' then 2375
    when 'brugweg' then 1083 when 'oranjelaan' then 754 when 'gouweplein' then 942 when 'hefbrug' then 855 when 'wokkels' then 3283 end;
  -- hoe lang de accu het op die route doet, in seconden
  accu double precision := case p_baan when 'chocola' then 100 when 'sintjan' then 90 when 'kleiweg' then 120 when 'oostpoort' then 100 when 'markt' then 90 when 'oosteinde' then 90 when 'oversteek' then 180 when 'brugweg' then 115 when 'oranjelaan' then 90 when 'gouweplein' then 125 when 'hefbrug' then 100 when 'wokkels' then 250 else 75 end;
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
      or p_duur > accu + 0.5 or m > p_duur * 20.5 -- één accu, en niet harder dan het toestel kan
      or rakel > m * 40 -- hooguit 8 punten per meter, keer 5
      or (kader > 27 * 1250 and p_baan not in ('brugweg', 'oranjelaan', 'gouweplein', 'hefbrug', 'wokkels')) or (p_baan in ('garage', 'vinnen', 'laan', 'tuinen', 'snelweg', 'kernen') and kader > 15 * 1250)
      or (p_baan in ('kanaalweg', 'oostpoort', 'markt', 'oosteinde', 'oversteek') and kader > 14 * 1250)
      or (p_baan in ('brugweg', 'oranjelaan', 'gouweplein', 'hefbrug', 'wokkels') and kader > 22 * 1250) or slot > 2500 or bonus not in (0, 500, 1000, 1500)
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
