-- Giảm vé cổ phục (VN-08, 29/11/2026).
--
-- Khách mặc cổ phục thuê ở tiệm đã được giám đốc duyệt thì được giảm vé
-- Tràng An, Bái Đính theo phần trăm của tiệm (5–30%, không miễn). Tiệm tự
-- đăng ký ở trang công khai /co-phuc; giám đốc duyệt ở /erp/co-phuc và đặt
-- phần trăm; tiệm nhận một mã CP-XXXXXX để đưa khách. Quầy nhập mã ở phiếu
-- lẻ (chỉ hai cơ sở ấy), web nhận mã ở cùng ô với mã mời bạn và chỉ giảm phần
-- vé Tràng An, Bái Đính trong gói. Hoa Lư không bán vé nên không có giảm.

begin;

-- 1. Tiệm thuê cổ phục --------------------------------------------------------------------

create table if not exists public.erp_tiem_co_phuc (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  ten text not null check (char_length(ten) between 2 and 120),
  dia_chi text not null check (char_length(dia_chi) between 4 and 240),
  so_dien_thoai text not null check (so_dien_thoai ~ '^[0-9+]{9,15}$'),
  nguoi_lien_he text not null check (char_length(nguoi_lien_he) between 2 and 120),
  ma text check (ma is null or ma ~ '^CP-[A-Z0-9]{6}$'),
  phan_tram integer check (phan_tram is null or phan_tram between 5 and 30),
  trang_thai text not null default 'cho-duyet'
    check (trang_thai in ('cho-duyet', 'da-duyet', 'tu-choi', 'tam-dung')),
  ly_do text check (ly_do is null or char_length(ly_do) <= 300),
  request_key text not null check (char_length(request_key) between 8 and 128),
  dang_ky_luc timestamptz not null default now(),
  quyet_luc timestamptz,
  quyet_boi text,
  unique (tenant_id, request_key),
  unique (tenant_id, ma),
  unique (id, tenant_id),
  -- Đã duyệt thì phải có mã và phần trăm.
  check (trang_thai <> 'da-duyet' or (ma is not null and phan_tram is not null))
);

create index if not exists erp_tiem_co_phuc_trang_thai_idx
  on public.erp_tiem_co_phuc (tenant_id, trang_thai, dang_ky_luc desc);

alter table public.erp_tiem_co_phuc enable row level security;

alter table public.erp_counter_sales
  add column if not exists co_phuc_id uuid;
alter table public.erp_counter_sales
  drop constraint if exists erp_counter_sales_co_phuc_fkey;
alter table public.erp_counter_sales
  add constraint erp_counter_sales_co_phuc_fkey
  foreign key (co_phuc_id, tenant_id)
  references public.erp_tiem_co_phuc(id, tenant_id) on delete restrict;

-- Phiếu lẻ có giảm khi và chỉ khi có tiệm cổ phục (5–30%); phiếu đoàn, vé mời
-- không kèm cổ phục. Các nhánh khác giữ nguyên như migration 118.
alter table public.erp_counter_sales
  drop constraint if exists erp_counter_sales_kind_shape_check;
alter table public.erp_counter_sales
  add constraint erp_counter_sales_kind_shape_check
  check (
    (
      sale_kind = 'single'
      and (
        (co_phuc_id is null and discount_percent = 0 and discount_vnd = 0)
        or (co_phuc_id is not null and discount_percent between 5 and 30 and discount_vnd >= 0)
      )
      and travel_company_id is null and group_leader_name is null
      and group_leader_phone is null and invoice_requested = false
      and comp_inviter_account_id is null and comp_inviter_name is null and comp_reason is null
      and payment_method <> 'complimentary'
    )
    or (
      sale_kind = 'group'
      and co_phuc_id is null
      and char_length(trim(group_leader_name)) between 2 and 120
      and (group_leader_phone is null or group_leader_phone ~ '^[0-9+ ]{8,16}$')
      and (invoice_requested = false or travel_company_id is not null)
      and comp_inviter_account_id is null and comp_inviter_name is null and comp_reason is null
      and payment_method <> 'complimentary'
    )
    or (
      sale_kind = 'comp'
      and co_phuc_id is null
      and payment_method = 'complimentary'
      and total_vnd = 0 and cash_received_vnd = 0
      and discount_percent = 100
      and comp_inviter_account_id is not null
      and char_length(trim(comp_inviter_name)) between 2 and 120
      and char_length(trim(comp_reason)) between 5 and 300
      and travel_company_id is null and group_leader_name is null
      and invoice_requested = false
    )
  );

alter table public.customer_orders
  add column if not exists ma_co_phuc text
    check (ma_co_phuc is null or ma_co_phuc ~ '^CP-[A-Z0-9]{6}$');
create index if not exists customer_orders_ma_co_phuc_idx
  on public.customer_orders (tenant_id, ma_co_phuc) where ma_co_phuc is not null;

-- 2. Tiệm đăng ký (trang công khai gọi qua máy chủ) ----------------------------------------

create or replace function public.co_phuc_dang_ky(
  p_tenant_id uuid,
  p_ten text,
  p_dia_chi text,
  p_so_dien_thoai text,
  p_nguoi_lien_he text,
  p_request_key text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sdt text := regexp_replace(coalesce(p_so_dien_thoai, ''), '[^0-9+]', '', 'g');
  v_tiem public.erp_tiem_co_phuc;
begin
  if p_tenant_id is null
     or char_length(trim(coalesce(p_ten, ''))) not between 2 and 120
     or char_length(trim(coalesce(p_dia_chi, ''))) not between 4 and 240
     or v_sdt !~ '^[0-9+]{9,15}$'
     or char_length(trim(coalesce(p_nguoi_lien_he, ''))) not between 2 and 120
     or char_length(coalesce(p_request_key, '')) not between 8 and 128 then
    raise exception using errcode = '22023', message = 'COSTUME_SHOP_INPUT_INVALID';
  end if;

  select tiem.* into v_tiem from public.erp_tiem_co_phuc tiem
  where tiem.tenant_id = p_tenant_id and tiem.request_key = p_request_key;
  if v_tiem.id is null then
    -- Một số điện thoại chỉ một đơn đang chờ hay đã duyệt: bấm gửi nhiều lần không thành nhiều tiệm.
    select tiem.* into v_tiem from public.erp_tiem_co_phuc tiem
    where tiem.tenant_id = p_tenant_id and tiem.so_dien_thoai = v_sdt
      and tiem.trang_thai in ('cho-duyet', 'da-duyet')
    limit 1;
  end if;
  if v_tiem.id is null then
    if (select count(*) from public.erp_tiem_co_phuc tiem
        where tiem.tenant_id = p_tenant_id and tiem.trang_thai = 'cho-duyet') >= 200 then
      raise exception using errcode = '54000', message = 'COSTUME_SHOP_QUEUE_FULL';
    end if;
    insert into public.erp_tiem_co_phuc (tenant_id, ten, dia_chi, so_dien_thoai, nguoi_lien_he, request_key)
    values (p_tenant_id, trim(p_ten), trim(p_dia_chi), v_sdt, trim(p_nguoi_lien_he), p_request_key)
    returning * into v_tiem;
  end if;
  return jsonb_build_object('id', v_tiem.id, 'ten', v_tiem.ten, 'trang_thai', v_tiem.trang_thai, 'dang_ky_luc', v_tiem.dang_ky_luc);
end;
$$;

-- 3. Giám đốc xem và quyết -----------------------------------------------------------------

create or replace function public.erp_co_phuc_danh_sach(p_tenant_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $ham$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', tiem.id, 'ten', tiem.ten, 'dia_chi', tiem.dia_chi,
    'so_dien_thoai', tiem.so_dien_thoai, 'nguoi_lien_he', tiem.nguoi_lien_he,
    'ma', tiem.ma, 'phan_tram', tiem.phan_tram, 'trang_thai', tiem.trang_thai,
    'ly_do', tiem.ly_do, 'dang_ky_luc', tiem.dang_ky_luc,
    'quyet_luc', tiem.quyet_luc, 'quyet_boi', tiem.quyet_boi,
    'luot_quay', (select count(*) from public.erp_counter_sales sale
                  where sale.tenant_id = tiem.tenant_id and sale.co_phuc_id = tiem.id and sale.status = 'completed'),
    'khach_quay', (select coalesce(sum(sale.adults + sale.children), 0) from public.erp_counter_sales sale
                   where sale.tenant_id = tiem.tenant_id and sale.co_phuc_id = tiem.id and sale.status = 'completed'),
    'giam_quay_vnd', (select coalesce(sum(sale.discount_vnd), 0) from public.erp_counter_sales sale
                      where sale.tenant_id = tiem.tenant_id and sale.co_phuc_id = tiem.id and sale.status = 'completed'),
    'don_web', (select count(*) from public.customer_orders o
                where o.tenant_id = tiem.tenant_id and o.ma_co_phuc = tiem.ma and o.status = 'confirmed'),
    'giam_web_vnd', (select coalesce(sum(o.giam_vnd), 0) from public.customer_orders o
                     where o.tenant_id = tiem.tenant_id and o.ma_co_phuc = tiem.ma and o.status = 'confirmed')
  ) order by case tiem.trang_thai when 'cho-duyet' then 0 when 'da-duyet' then 1 when 'tam-dung' then 2 else 3 end,
             tiem.dang_ky_luc desc), '[]'::jsonb)
  from public.erp_tiem_co_phuc tiem
  where tiem.tenant_id = p_tenant_id;
$ham$;

create or replace function public.erp_co_phuc_quyet(
  p_tenant_id uuid,
  p_tiem_id uuid,
  p_actor_account_id text,
  p_quyet text,
  p_phan_tram integer default null,
  p_ly_do text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor text := trim(coalesce(p_actor_account_id, ''));
  v_tiem public.erp_tiem_co_phuc;
  v_ma text;
begin
  if p_tenant_id is null or p_tiem_id is null or char_length(v_actor) not between 2 and 100
     or p_quyet is null or p_quyet not in ('duyet', 'tu-choi', 'tam-dung')
     or (p_quyet = 'duyet' and (p_phan_tram is null or p_phan_tram not between 5 and 30)) then
    raise exception using errcode = '22023', message = 'COSTUME_SHOP_DECISION_INVALID';
  end if;

  select tiem.* into v_tiem from public.erp_tiem_co_phuc tiem
  where tiem.tenant_id = p_tenant_id and tiem.id = p_tiem_id for update;
  if v_tiem.id is null then
    raise exception using errcode = 'P0002', message = 'COSTUME_SHOP_NOT_FOUND';
  end if;

  if p_quyet = 'duyet' then
    -- Mở lại tiệm đã tạm dừng thì giữ mã cũ: khách đang cầm mã ấy vẫn dùng được.
    v_ma := v_tiem.ma;
    while v_ma is null loop
      v_ma := 'CP-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
      if exists (select 1 from public.erp_tiem_co_phuc t where t.tenant_id = p_tenant_id and t.ma = v_ma) then
        v_ma := null;
      end if;
    end loop;
    update public.erp_tiem_co_phuc set
      trang_thai = 'da-duyet', ma = v_ma, phan_tram = p_phan_tram, ly_do = null,
      quyet_luc = now(), quyet_boi = v_actor
    where id = v_tiem.id returning * into v_tiem;
  else
    update public.erp_tiem_co_phuc set
      trang_thai = p_quyet,
      ly_do = nullif(trim(coalesce(p_ly_do, '')), ''),
      quyet_luc = now(), quyet_boi = v_actor
    where id = v_tiem.id returning * into v_tiem;
  end if;

  return jsonb_build_object('id', v_tiem.id, 'trang_thai', v_tiem.trang_thai, 'ma', v_tiem.ma, 'phan_tram', v_tiem.phan_tram);
end;
$$;

-- 4. Tra mã (quầy và web báo ngay mã sai) --------------------------------------------------

create or replace function public.co_phuc_tra_ma(p_tenant_id uuid, p_ma text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $ham$
  select jsonb_build_object('ten', tiem.ten, 'ma', tiem.ma, 'phan_tram', tiem.phan_tram)
  from public.erp_tiem_co_phuc tiem
  where tiem.tenant_id = p_tenant_id and tiem.ma = upper(trim(coalesce(p_ma, '')))
    and tiem.trang_thai = 'da-duyet';
$ham$;

-- Phần giảm của một đơn web: chỉ phần vé Tràng An, Bái Đính trong gói, đã trừ
-- phần giảm gói, rồi nhân phần trăm của tiệm; làm tròn xuống nghìn đồng.
create or replace function public.co_phuc_giam_don(
  p_tenant_id uuid,
  p_product_id uuid,
  p_on date,
  p_adults integer,
  p_children integer,
  p_phan_tram integer
)
returns integer
language sql
stable
security definer
set search_path = ''
as $ham$
  with gia as (
    select
      coalesce((
        select list.unit_price_vnd from public.erp_counter_price_list list
        where list.tenant_id = p_tenant_id and list.site_id = ps.site_id
          and list.product = 'adult' and list.effective_from <= p_on
        order by list.effective_from desc, list.revision desc limit 1
      ), 0)::bigint * greatest(p_adults, 0)
      + coalesce((
        select list.unit_price_vnd from public.erp_counter_price_list list
        where list.tenant_id = p_tenant_id and list.site_id = ps.site_id
          and list.product = 'child' and list.effective_from <= p_on
        order by list.effective_from desc, list.revision desc limit 1
      ), 0)::bigint * greatest(p_children, 0) as tien
    from public.product_sites ps
    where ps.product_id = p_product_id
      and ps.site_id in ('10000000-0000-4000-8000-000000000001'::uuid, '10000000-0000-4000-8000-000000000003'::uuid)
  ),
  goi as (
    select coalesce((select parts.giam from public.customer_product_price_parts(p_tenant_id, p_product_id, p_on) parts), 0) as pct
  )
  select ((coalesce((select sum(gia.tien) from gia), 0) * (100 - goi.pct) * least(greatest(p_phan_tram, 0), 30))
          / 10000 / 1000 * 1000)::integer
  from goi;
$ham$;

-- 5. Bán vé quầy nhận mã cổ phục -----------------------------------------------------------

drop function if exists public.erp_create_counter_sale(uuid, uuid, text, text, text, integer, integer, text, bigint, text, boolean, text);

create or replace function public.erp_create_counter_sale(
  p_tenant_id uuid,
  p_site_id uuid,
  p_actor_account_id text,
  p_actor_name text,
  p_acting_director_account_id text,
  p_adults integer,
  p_children integer,
  p_payment_method text,
  p_cash_received_vnd bigint,
  p_payment_reference text,
  p_cash_counted_confirmed boolean,
  p_request_key text,
  -- 135: ma co phuc cua tiem thue; chi Trang An, Bai Dinh.
  p_ma_co_phuc text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor_id text := trim(coalesce(p_actor_account_id, ''));
  v_actor_name text := trim(coalesce(p_actor_name, ''));
  v_director text := nullif(trim(coalesce(p_acting_director_account_id, '')), '');
  v_key text := nullif(trim(coalesce(p_request_key, '')), '');
  v_method text := trim(coalesce(p_payment_method, ''));
  v_reference text := nullif(upper(trim(coalesce(p_payment_reference, ''))), '');
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_existing public.erp_counter_sales;
  v_sale public.erp_counter_sales;
  v_ticket public.erp_tickets;
  v_price public.erp_counter_price_list;
  v_total bigint := 0;
  v_received bigint;
  v_product text;
  v_quantity integer;
  v_note text;
  v_ma_co_phuc text := nullif(upper(trim(coalesce(p_ma_co_phuc, ''))), '');
  v_tiem public.erp_tiem_co_phuc;
  v_giam bigint := 0;
begin
  if p_tenant_id is null or p_site_id is null
     or char_length(v_actor_id) not between 2 and 100
     or char_length(v_actor_name) not between 1 and 200
     or p_adults is null or p_adults not between 0 and 45
     or p_children is null or p_children not between 0 and 45
     or p_adults + p_children not between 1 and 45
     or v_key is null or char_length(v_key) not between 8 and 128 then
    raise exception using errcode = '22023', message = 'COUNTER_SALE_INPUT_INVALID';
  end if;

  if v_method not in ('cash', 'qr-transfer')
     or (v_method = 'cash' and (p_cash_received_vnd is null or p_cash_received_vnd not between 0 and 1000000000))
     or (v_reference is not null and v_reference !~ '^[A-Z0-9-]{4,40}$') then
    raise exception using errcode = '22023', message = 'COUNTER_SALE_PAYMENT_INVALID';
  end if;

  if not exists (
    select 1 from public.sites site where site.id = p_site_id and site.tenant_id = p_tenant_id
  ) then
    raise exception using errcode = '23503', message = 'GATE_SCAN_SITE_TENANT_MISMATCH';
  end if;

  if not public.erp_counter_actor_can_sell(p_tenant_id, p_site_id, v_actor_id) then
    raise exception using errcode = '42501', message = 'COUNTER_SALE_ACTOR_REQUIRED';
  end if;

  select * into v_existing from public.erp_counter_sales sale
  where sale.tenant_id = p_tenant_id and sale.request_key = v_key;
  if v_existing.id is not null then
    if v_existing.sold_by_account_id <> v_actor_id or v_existing.site_id <> p_site_id then
      raise exception using errcode = '22023', message = 'COUNTER_SALE_INPUT_INVALID';
    end if;
    return public.erp_counter_sale_receipt(p_tenant_id, v_existing.id);
  end if;

  if coalesce(p_cash_counted_confirmed, false) is not true then
    raise exception using errcode = '22023', message = 'COUNTER_SALE_CASH_NOT_CONFIRMED';
  end if;

  foreach v_product in array array['adult', 'child'] loop
    v_quantity := case v_product when 'adult' then p_adults else p_children end;
    if v_quantity > 0 then
      select * into v_price from public.erp_counter_price_list list
      where list.tenant_id = p_tenant_id and list.site_id = p_site_id
        and list.product = v_product and list.effective_from <= v_today
      order by list.effective_from desc, list.revision desc
      limit 1;
      if v_price.id is null then
        raise exception using errcode = 'P0002', message = 'COUNTER_SALE_PRICE_MISSING';
      end if;
      v_total := v_total + v_price.unit_price_vnd::bigint * v_quantity;
      v_price := null;
    end if;
  end loop;

  -- 135: khách mặc cổ phục, có mã của tiệm đã duyệt: giảm theo phần trăm của tiệm.
  if v_ma_co_phuc is not null then
    if p_site_id not in ('10000000-0000-4000-8000-000000000001'::uuid, '10000000-0000-4000-8000-000000000003'::uuid) then
      raise exception using errcode = '22023', message = 'COUNTER_COSTUME_SITE_NOT_ELIGIBLE';
    end if;
    select tiem.* into v_tiem from public.erp_tiem_co_phuc tiem
    where tiem.tenant_id = p_tenant_id and tiem.ma = v_ma_co_phuc and tiem.trang_thai = 'da-duyet';
    if v_tiem.id is null then
      raise exception using errcode = '22023', message = 'COUNTER_COSTUME_CODE_INVALID';
    end if;
    v_giam := v_total * v_tiem.phan_tram / 100 / 1000 * 1000;
    v_total := v_total - v_giam;
  end if;

  -- Chuyển khoản: nhận đúng bằng tổng, bỏ qua số màn hình gửi lên.
  v_received := case when v_method = 'qr-transfer' then v_total else p_cash_received_vnd end;
  if v_received < v_total then
    raise exception using errcode = '22023', message = 'COUNTER_SALE_CASH_SHORT';
  end if;

  insert into public.erp_counter_sales (
    tenant_id, site_id, sale_code, sold_by_account_id, sold_by_name,
    acting_director_account_id, business_date, payment_method, payment_reference,
    adults, children, total_vnd, cash_received_vnd, cash_counted_confirmed, request_key,
    discount_percent, discount_vnd, co_phuc_id
  ) values (
    p_tenant_id, p_site_id,
    'PT-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
    v_actor_id, v_actor_name, v_director, v_today, v_method, v_reference,
    p_adults, p_children, v_total, v_received, true, v_key,
    coalesce(v_tiem.phan_tram, 0), v_giam, v_tiem.id
  ) returning * into v_sale;

  foreach v_product in array array['adult', 'child'] loop
    v_quantity := case v_product when 'adult' then p_adults else p_children end;
    if v_quantity > 0 then
      select * into v_price from public.erp_counter_price_list list
      where list.tenant_id = p_tenant_id and list.site_id = p_site_id
        and list.product = v_product and list.effective_from <= v_today
      order by list.effective_from desc, list.revision desc
      limit 1;

      insert into public.erp_tickets (
        tenant_id, site_id, ticket_code, product, channel, valid_on, entries_allowed,
        booking_reference
      ) values (
        p_tenant_id, p_site_id,
        'QUAY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
        v_product, 'quay-ve', v_today, v_quantity, v_sale.sale_code
      ) returning * into v_ticket;

      insert into public.erp_counter_sale_lines (
        tenant_id, sale_id, product, quantity, unit_price_vnd, line_total_vnd,
        price_list_id, ticket_id
      ) values (
        p_tenant_id, v_sale.id, v_product, v_quantity, v_price.unit_price_vnd,
        v_price.unit_price_vnd::bigint * v_quantity, v_price.id, v_ticket.id
      );
      v_price := null;
    end if;
  end loop;

  v_note := format(
    'Bán %s người lớn, %s trẻ em. %s%s',
    p_adults, p_children,
    case when v_method = 'qr-transfer'
      then 'Chuyển khoản QR ' || v_total || ' đ' || coalesce(', nội dung ' || v_reference, '') || '.'
      else 'Tiền mặt: nhận ' || v_received || ' đ, thối ' || (v_received - v_total) || ' đ.' end,
    case when v_tiem.id is not null
      then ' Giảm cổ phục ' || v_tiem.phan_tram || '% (' || v_tiem.ten || ', mã ' || v_tiem.ma || '): ' || v_giam || ' đ.'
      else '' end ||
    case when v_director is not null
      then ' Thao tác bởi giám đốc ' || v_director || ' khi xem thử.'
      else '' end
  );
  insert into public.erp_counter_sale_events (
    tenant_id, site_id, sale_id, event_type, actor_account_id, actor_display_name,
    acting_director_account_id, amount_vnd, note
  ) values (
    p_tenant_id, p_site_id, v_sale.id, 'counter-sale.completed', v_actor_id, v_actor_name,
    v_director, v_total, v_note
  );

  return public.erp_counter_sale_receipt(p_tenant_id, v_sale.id);

exception
  when unique_violation then
    select * into v_existing from public.erp_counter_sales sale
    where sale.tenant_id = p_tenant_id and sale.request_key = v_key;
    if v_existing.id is not null
       and v_existing.sold_by_account_id = v_actor_id
       and v_existing.site_id = p_site_id then
      return public.erp_counter_sale_receipt(p_tenant_id, v_existing.id);
    end if;
    raise;
end;
$$;

-- 6. Phiếu quầy ghi tiệm cổ phục ------------------------------------------------------------

create or replace function public.erp_counter_sale_receipt(
  p_tenant_id uuid,
  p_sale_id uuid
)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $ham$
  select jsonb_build_object(
    'sale_code', sale.sale_code,
    'site_id', sale.site_id,
    'sold_by_account_id', sale.sold_by_account_id,
    'sold_by_name', sale.sold_by_name,
    'acting_director_account_id', sale.acting_director_account_id,
    'sold_at', sale.sold_at,
    'business_date', sale.business_date,
    'payment_method', sale.payment_method,
    'payment_reference', sale.payment_reference,
    'adults', sale.adults,
    'children', sale.children,
    'total_vnd', sale.total_vnd,
    'cash_received_vnd', sale.cash_received_vnd,
    'change_vnd', sale.change_vnd,
    'status', sale.status,
    'voided_by_name', sale.voided_by_name,
    'voided_at', sale.voided_at,
    'void_reason', sale.void_reason,
    'sale_kind', sale.sale_kind,
    'discount_percent', sale.discount_percent,
    'discount_vnd', sale.discount_vnd,
    'group_leader_name', sale.group_leader_name,
    'group_leader_phone', sale.group_leader_phone,
    'invoice_requested', sale.invoice_requested,
    'comp_inviter_name', sale.comp_inviter_name,
    'comp_reason', sale.comp_reason,
    -- 135: tiệm cổ phục của phiếu giảm cổ phục.
    'co_phuc', (
      select jsonb_build_object('id', tiem.id, 'ten', tiem.ten, 'ma', tiem.ma, 'phan_tram', tiem.phan_tram)
      from public.erp_tiem_co_phuc tiem
      where tiem.id = sale.co_phuc_id and tiem.tenant_id = sale.tenant_id
    ),
    'travel_company', (
      select jsonb_build_object(
        'id', company.id, 'name', company.name, 'tax_code', company.tax_code,
        'address', company.address, 'invoice_email', company.invoice_email
      )
      from public.erp_travel_companies company
      where company.id = sale.travel_company_id and company.tenant_id = sale.tenant_id
    ),
    'group_code', (
      select grp.group_code
      from public.erp_counter_sale_lines line
      join public.erp_visitor_groups grp
        on grp.ticket_id = line.ticket_id and grp.tenant_id = line.tenant_id
      where line.tenant_id = sale.tenant_id and line.sale_id = sale.id
      limit 1
    ),
    'lines', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'product', line.product,
            'quantity', line.quantity,
            'unit_price_vnd', line.unit_price_vnd,
            'line_total_vnd', line.line_total_vnd,
            'ticket_code', ticket.ticket_code,
            'entries_allowed', ticket.entries_allowed,
            'entries_used', ticket.entries_used,
            'ticket_status', ticket.status
          )
          order by line.product
        )
        from public.erp_counter_sale_lines line
        join public.erp_tickets ticket
          on ticket.id = line.ticket_id and ticket.tenant_id = line.tenant_id
        where line.tenant_id = sale.tenant_id and line.sale_id = sale.id
      ),
      '[]'::jsonb
    )
  )
  from public.erp_counter_sales sale
  where sale.tenant_id = p_tenant_id and sale.id = p_sale_id;
$ham$;

-- 7. Giữ chỗ web nhận mã cổ phục ở ô mã mời -------------------------------------------------

create or replace function public.customer_create_booking_hold(
  p_tenant_id uuid,
  p_request_id uuid,
  p_anonymous_id uuid,
  p_product_id uuid,
  p_visit_date date,
  p_party_size integer,
  p_occurred_at timestamptz,
  p_slot_starts_at timestamptz default null,
  -- TC-03: tach nguoi lon / tre em. De trong thi moi khach tinh la nguoi
  -- lon, dung bang hanh vi truoc TC-03 — moi loi goi cu van chay y nhu truoc.
  p_adults integer default null,
  p_children integer default null,
  -- 125: ma moi cua mot khach khac, giam 10% don nay.
  -- 135: cung o nay nhan ma co phuc CP-XXXXXX, giam phan ve Trang An, Bai Dinh.
  p_ma_moi text default null
)
returns table (
  order_id uuid,
  order_code text,
  hold_id uuid,
  hold_status text,
  expires_at timestamptz,
  total_vnd integer,
  currency text,
  slots jsonb,
  inserted boolean,
  discount_vnd integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_source_profile_id uuid;
  v_profile_id uuid;
  v_product public.products;
  v_existing_hold public.customer_booking_holds;
  v_existing_order public.customer_orders;
  v_order public.customer_orders;
  v_hold public.customer_booking_holds;
  v_template public.customer_product_capacity_templates;
  v_threshold public.erp_capacity_thresholds;
  v_slot public.customer_booking_slots;
  v_starts_at timestamptz;
  v_ends_at timestamptz;
  v_reserved integer;
  v_template_count integer := 0;
  v_payload_digest text;
  v_slots jsonb;
  v_adults integer;
  v_children integer;
  v_unit_price integer;
  v_child_price integer;
  v_ma_moi text := nullif(upper(trim(coalesce(p_ma_moi, ''))), '');
  v_giam integer := 0;
  v_ma_co_phuc text;
  v_tiem public.erp_tiem_co_phuc;
begin
  if p_tenant_id is null or p_request_id is null or p_anonymous_id is null
     or p_product_id is null or p_visit_date is null
     or p_party_size not between 1 and 45 or p_occurred_at is null
     or p_occurred_at > now() + interval '5 minutes'
     or p_visit_date < (now() at time zone 'Asia/Ho_Chi_Minh')::date
     or p_visit_date > (now() at time zone 'Asia/Ho_Chi_Minh')::date + 90 then
    raise exception using errcode = '22023', message = 'CUSTOMER_BOOKING_INPUT_INVALID';
  end if;

  -- TC-15: tran 45 khach mot luot dat.
  --
  -- Khong phai con so tuy tien: mot xe khach lon o Viet Nam la 45 cho, va
  -- chu du an noi thang la co doan 32 nguoi. Van phai co tran, vi tran o day
  -- chan mot cu go nham thanh mot luot giu 10.000 cho.

  -- TC-03: hai nhom tuoi phai cong dung bang tong so khach.
  --
  -- Khong suy dien, khong tu lam tron. So tre em quyet dinh cho ngoi tren
  -- thuyen va nguoi di kem, nen mot con so sai o day di thang ra toi cong.
  -- Bat buoc it nhat mot nguoi lon: tre em khong di mot minh.
  v_adults := coalesce(p_adults, p_party_size);
  v_children := coalesce(p_children, 0);
  if v_adults < 1 or v_children < 0 or v_adults + v_children <> p_party_size then
    raise exception using errcode = '22023', message = 'CUSTOMER_BOOKING_PARTY_MIX_INVALID';
  end if;

  -- 135: ma co phuc di chung o voi ma moi; tiem phai da duoc giam doc duyet.
  if v_ma_moi like 'CP-%' then
    v_ma_co_phuc := v_ma_moi;
    v_ma_moi := null;
    select tiem.* into v_tiem from public.erp_tiem_co_phuc tiem
    where tiem.tenant_id = p_tenant_id and tiem.ma = v_ma_co_phuc and tiem.trang_thai = 'da-duyet';
    if v_tiem.id is null then
      raise exception using errcode = '22023', message = 'CUSTOMER_COSTUME_CODE_INVALID';
    end if;
  end if;

  -- 125: ma moi phai co that. Sai thi bao ngay, khong lang le bo qua.
  if v_ma_moi is not null and not exists (
    select 1 from public.customer_referral_codes code
    where code.tenant_id = p_tenant_id and code.code = v_ma_moi
  ) then
    raise exception using errcode = '22023', message = 'CUSTOMER_REFERRAL_CODE_INVALID';
  end if;

  -- Serialize retries before any side effect so concurrent use of one key is
  -- a replay, never a leaked unique-constraint failure.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_tenant_id::text || ':booking:' || p_request_id::text, 0)
  );

  insert into public.customer_profiles as existing (tenant_id, anonymous_id)
  values (p_tenant_id, p_anonymous_id)
  on conflict (tenant_id, anonymous_id) do update set
    updated_at = greatest(existing.updated_at, now())
  returning existing.id into v_source_profile_id;
  v_profile_id := public.customer_canonical_profile_id(p_tenant_id, v_source_profile_id);
  if v_profile_id is null then
    raise exception using errcode = 'P0002', message = 'CUSTOMER_PROFILE_NOT_FOUND';
  end if;

  v_payload_digest := public.customer_booking_payload_digest(
    p_product_id, p_visit_date, p_party_size, p_slot_starts_at,
    v_adults, v_children
  );
  select hold.* into v_existing_hold
  from public.customer_booking_holds hold
  where hold.tenant_id = p_tenant_id and hold.idempotency_key = p_request_id;
  if v_existing_hold.id is not null then
    if public.customer_canonical_profile_id(
         p_tenant_id, v_existing_hold.profile_id
       ) <> v_profile_id
       or v_existing_hold.payload_digest <> v_payload_digest then
      raise exception using errcode = '23505', message = 'CUSTOMER_BOOKING_ID_COLLISION';
    end if;
    select customer_order.* into v_existing_order
    from public.customer_orders customer_order
    where customer_order.id = v_existing_hold.order_id
      and customer_order.tenant_id = p_tenant_id;
    -- 125: cung khoa giu cho ma doi ma moi la mot luot dat khac.
    if v_existing_order.ma_moi is distinct from v_ma_moi
       or v_existing_order.ma_co_phuc is distinct from v_ma_co_phuc then
      raise exception using errcode = '23505', message = 'CUSTOMER_BOOKING_ID_COLLISION';
    end if;
    if v_existing_hold.status = 'active' and v_existing_hold.expires_at <= now() then
      update public.customer_booking_holds
      set status = 'expired'
      where id = v_existing_hold.id
      returning * into v_existing_hold;
      update public.customer_orders
      set status = 'expired', updated_at = now()
      where id = v_existing_order.id
      returning * into v_existing_order;
    end if;
    select coalesce(jsonb_agg(jsonb_build_object(
      'slot_id', slot.id,
      'site_id', slot.site_id,
      'starts_at', slot.starts_at,
      'ends_at', slot.ends_at,
      'capacity_source', slot.capacity_source_kind,
      'threshold_version', slot.threshold_version
    ) order by slot.starts_at, slot.site_id), '[]'::jsonb)
    into v_slots
    from public.customer_booking_hold_slots hold_slot
    join public.customer_booking_slots slot on slot.id = hold_slot.slot_id
    where hold_slot.hold_id = v_existing_hold.id;
    return query select
      v_existing_order.id, v_existing_order.order_code, v_existing_hold.id,
      v_existing_hold.status,
      v_existing_hold.expires_at, v_existing_order.total_vnd,
      v_existing_order.currency, v_slots, false, v_existing_order.giam_vnd;
    return;
  end if;

  if (
    select count(*)
    from public.customer_booking_holds hold
    where hold.tenant_id = p_tenant_id
      and hold.profile_id = v_profile_id
      and hold.created_at > now() - interval '1 hour'
  ) >= 10 then
    raise exception using errcode = '54000', message = 'CUSTOMER_BOOKING_RATE_LIMITED';
  end if;

  select product.* into v_product
  from public.products product
  where product.id = p_product_id
    and product.tenant_id = p_tenant_id
    and product.active
    and product.ledger_type = 'service-commerce';
  if v_product.id is null then
    raise exception using errcode = 'P0002', message = 'CUSTOMER_PRODUCT_UNAVAILABLE';
  end if;
  -- 124: giá theo bảng giá quầy áp dụng cho ngày đi, không theo cột demo_price_vnd.
  -- 125: thêm giá trẻ 1m–1m3 (gói đã trừ phần giảm gói ở cả hai giá).
  select parts.nguoi_lon, parts.tre_em into v_unit_price, v_child_price
  from public.customer_product_price_parts(p_tenant_id, v_product.id, p_visit_date) parts;
  -- 125: mã mời giảm 10% đơn vé, làm tròn xuống nghìn. Dịch vụ giá riêng
  -- (Bàn Trăng) không nhận mã mời.
  if v_ma_moi is not null then
    if not v_product.gia_theo_ve_cong then
      raise exception using errcode = '22023', message = 'CUSTOMER_REFERRAL_NOT_APPLICABLE';
    end if;
    v_giam := ((v_unit_price::bigint * v_adults + v_child_price::bigint * v_children) / 10000 * 1000)::integer;
  end if;
  -- 135: ma co phuc chi giam phan ve Trang An, Bai Dinh trong goi.
  if v_ma_co_phuc is not null then
    if not v_product.gia_theo_ve_cong then
      raise exception using errcode = '22023', message = 'CUSTOMER_COSTUME_NOT_APPLICABLE';
    end if;
    v_giam := public.co_phuc_giam_don(p_tenant_id, v_product.id, p_visit_date, v_adults, v_children, v_tiem.phan_tram);
    if v_giam <= 0 then
      raise exception using errcode = '22023', message = 'CUSTOMER_COSTUME_NOT_APPLICABLE';
    end if;
  end if;

  insert into public.customer_orders (
    tenant_id, profile_id, product_id, order_code, visit_date, party_size,
    adults, children, unit_price_vnd, child_unit_price_vnd, giam_vnd, ma_moi, ma_co_phuc,
    total_vnd, currency, status
  ) values (
    p_tenant_id, v_profile_id, v_product.id,
    'NBJ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
    p_visit_date, p_party_size, v_adults, v_children, v_unit_price, v_child_price,
    v_giam, v_ma_moi, v_ma_co_phuc,
    -- 125: người lớn + trẻ 1m–1m3 − phần giảm của mã mời. Trẻ dưới 1m không có vé.
    v_unit_price * v_adults + v_child_price * v_children - v_giam, 'VND', 'holding'
  ) returning * into v_order;

  -- Hai dong tach bach, hai muc gia khac han nhau.
  --
  -- 125: dong 'child' la tre 1m–1m3, co gia rieng theo bang gia quay. Tre
  -- duoi 1m khong mua ve va khong vao don.
  --
  -- Van ghi ra thanh mot dong rieng chu khong bo di, vi ba ly do: don hang
  -- phai doc duoc la co bao nhieu tre nho di cung, ke toan phai thay ro doan
  -- nay tre tra bao nhieu, va sau nay chu du an doi y ve gia thi chi phai
  -- sua dung bang gia quay.
  insert into public.customer_order_lines (
    tenant_id, order_id, product_id, guest_group, quantity,
    unit_price_vnd, total_vnd, ledger_type
  ) values (
    p_tenant_id, v_order.id, v_product.id, 'adult', v_adults,
    v_unit_price, v_unit_price * v_adults,
    'service-commerce'
  );
  if v_children > 0 then
    insert into public.customer_order_lines (
      tenant_id, order_id, product_id, guest_group, quantity,
      unit_price_vnd, total_vnd, ledger_type
    ) values (
      p_tenant_id, v_order.id, v_product.id, 'child', v_children,
      v_child_price, v_child_price * v_children,
      'service-commerce'
    );
  end if;

  insert into public.customer_booking_holds (
    tenant_id, order_id, profile_id, idempotency_key, payload_digest,
    status, expires_at
  ) values (
    p_tenant_id, v_order.id, v_profile_id, p_request_id, v_payload_digest,
    'active', now() + interval '15 minutes'
  ) returning * into v_hold;

  for v_template in
    select template.*
    from public.customer_product_capacity_templates template
    where template.tenant_id = p_tenant_id
      and template.product_id = p_product_id
      and template.active
      -- Khong truyen khung gio thi giu nguyen hanh vi cu: giu moi khung dang bat.
      and (
        p_slot_starts_at is null
        -- GIO KHOI HANH cua chuyen, khong phai gio cua tung chang. Doi cho nay
        -- ve local_start_time la cat doi hanh trinh nhieu chang mot lan nua.
        or (p_visit_date + template.departure_time) at time zone 'Asia/Ho_Chi_Minh' = p_slot_starts_at
      )
    -- Thu tu nay la THU TU KHOA, khong phai chuyen trinh bay.
    -- local_start_time cong voi p_visit_date ra dung starts_at, nen
    -- (gio, co so) la mot thu tu toan phan tren bang khung gio va moi giao
    -- dich deu di theo mot chieu. customer_confirm_simulated_booking khoa
    -- theo dung thu tu nay — hai ham di nguoc chieu nhau la cong thuc
    -- cua deadlock.
    order by template.local_start_time, template.site_id
  loop
    v_template_count := v_template_count + 1;
    select threshold.* into v_threshold
    from public.erp_capacity_thresholds threshold
    where threshold.tenant_id = p_tenant_id
      and threshold.site_id = v_template.site_id
      and threshold.effective_from <= p_visit_date
    order by threshold.effective_capacity asc, threshold.effective_from desc,
      threshold.threshold_code
    limit 1
    for share;
    if v_threshold.id is null then
      raise exception using errcode = 'P0002', message = 'CUSTOMER_CAPACITY_SOURCE_MISSING';
    end if;

    v_starts_at := (p_visit_date + v_template.local_start_time)
      at time zone 'Asia/Ho_Chi_Minh';
    v_ends_at := v_starts_at + make_interval(mins => v_template.duration_minutes);
    if v_starts_at <= now() + interval '5 minutes' then
      raise exception using errcode = '22023', message = 'CUSTOMER_BOOKING_SLOT_PAST';
    end if;

    insert into public.customer_booking_slots as booking_slot (
      tenant_id, site_id, capacity_threshold_id,
      starts_at, ends_at, capacity_snapshot, threshold_version,
      capacity_source_kind, status
    ) values (
      p_tenant_id, v_template.site_id, v_threshold.id,
      v_starts_at, v_ends_at, v_threshold.effective_capacity, v_threshold.version,
      v_threshold.source_kind, 'open'
    )
    -- TC-03: tao va khoa hang khung gio trong DUNG MOT cau lenh.
    --
    -- do nothing roi select ... for update co hai lo. Mot: neu mot giao
    -- dich khac vua chen dung hang nay ma chua commit thi do nothing bo
    -- qua, con select chua nhin thay hang — khung gio thanh null va ca luot
    -- giu cho hong theo mot cach rat kho doc. Hai: hai cau lenh la hai thoi
    -- diem khoa khac nhau. do update cho giao dich kia xong roi tra ve hang
    -- that, da khoa san.
    on conflict (tenant_id, site_id, starts_at) do update
      set updated_at = now()
    returning booking_slot.* into v_slot;
    if v_slot.status <> 'open' then
      raise exception using errcode = 'P0001', message = 'CUSTOMER_BOOKING_SLOT_PAUSED';
    end if;
    if v_slot.threshold_version <> v_threshold.version
       or v_slot.capacity_threshold_id <> v_threshold.id
       or v_slot.capacity_snapshot <> v_threshold.effective_capacity then
      update public.customer_booking_slots
      set capacity_threshold_id = v_threshold.id,
          capacity_snapshot = v_threshold.effective_capacity,
          threshold_version = v_threshold.version,
          capacity_source_kind = v_threshold.source_kind,
          updated_at = now()
      where id = v_slot.id
      returning * into v_slot;
    end if;

    select coalesce(sum(hold_slot.quantity), 0)::integer into v_reserved
    from public.customer_booking_hold_slots hold_slot
    join public.customer_booking_holds hold on hold.id = hold_slot.hold_id
    where hold_slot.tenant_id = p_tenant_id
      and hold_slot.slot_id = v_slot.id
      and (
        hold.status = 'converted'
        or (hold.status = 'active' and hold.expires_at > now())
      );
    -- Tru theo p_party_size (nguoi lon + tre 1m–1m3): moi nguoi co ve ngoi
    -- mot cho tren thuyen.
    if v_reserved + p_party_size > v_slot.capacity_snapshot then
      raise exception using errcode = 'P0001', message = 'CUSTOMER_CAPACITY_UNAVAILABLE';
    end if;
    insert into public.customer_booking_hold_slots (
      tenant_id, hold_id, slot_id, quantity
    ) values (p_tenant_id, v_hold.id, v_slot.id, p_party_size);
  end loop;

  if v_template_count = 0 then
    -- Hai nguyen nhan khac han nhau, dung chung mot thong diep thi nguoi doc
    -- khong biet minh phai sua gi: san pham chua co lich ban nao, hay khach
    -- chon dung mot khung gio khong duoc mo.
    if p_slot_starts_at is not null then
      raise exception using errcode = 'P0002', message = 'CUSTOMER_BOOKING_SLOT_NOT_OFFERED';
    end if;
    raise exception using errcode = 'P0002', message = 'CUSTOMER_CAPACITY_SOURCE_MISSING';
  end if;

  insert into public.customer_commerce_audit_events (
    tenant_id, profile_id, order_id, hold_id, event_type, metadata, occurred_at
  ) values (
    p_tenant_id, v_profile_id, v_order.id, v_hold.id, 'hold-created',
    jsonb_build_object(
      'visit_date', p_visit_date,
      'party_size', p_party_size,
      'adults', v_adults,
      'children', v_children,
      'slot_count', v_template_count,
      'referral', v_ma_moi is not null,
      'mode', 'simulation'
    ), p_occurred_at
  );

  select coalesce(jsonb_agg(jsonb_build_object(
    'slot_id', slot.id,
    'site_id', slot.site_id,
    'starts_at', slot.starts_at,
    'ends_at', slot.ends_at,
    'capacity_source', slot.capacity_source_kind,
    'threshold_version', slot.threshold_version
  ) order by slot.starts_at, slot.site_id), '[]'::jsonb)
  into v_slots
  from public.customer_booking_hold_slots hold_slot
  join public.customer_booking_slots slot on slot.id = hold_slot.slot_id
  where hold_slot.hold_id = v_hold.id;

  return query select
    v_order.id, v_order.order_code, v_hold.id, v_hold.status,
    v_hold.expires_at, v_order.total_vnd, v_order.currency, v_slots, true, v_order.giam_vnd;
end;
$$;

-- 8. Khoá cửa ------------------------------------------------------------------------------

revoke all on table public.erp_tiem_co_phuc from public, anon, authenticated;
revoke all on function public.co_phuc_dang_ky(uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.co_phuc_dang_ky(uuid, text, text, text, text, text) to service_role;
revoke all on function public.erp_co_phuc_danh_sach(uuid) from public, anon, authenticated;
grant execute on function public.erp_co_phuc_danh_sach(uuid) to service_role;
revoke all on function public.erp_co_phuc_quyet(uuid, uuid, text, text, integer, text) from public, anon, authenticated;
grant execute on function public.erp_co_phuc_quyet(uuid, uuid, text, text, integer, text) to service_role;
revoke all on function public.co_phuc_tra_ma(uuid, text) from public, anon, authenticated;
grant execute on function public.co_phuc_tra_ma(uuid, text) to service_role;
revoke all on function public.co_phuc_giam_don(uuid, uuid, date, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.co_phuc_giam_don(uuid, uuid, date, integer, integer, integer) to service_role;
revoke all on function public.erp_create_counter_sale(uuid, uuid, text, text, text, integer, integer, text, bigint, text, boolean, text, text) from public, anon, authenticated;
grant execute on function public.erp_create_counter_sale(uuid, uuid, text, text, text, integer, integer, text, bigint, text, boolean, text, text) to service_role;

commit;
