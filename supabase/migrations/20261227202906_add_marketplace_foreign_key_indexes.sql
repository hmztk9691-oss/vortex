-- Cover foreign-key lookups used by joins, deletes, and row-level ownership checks.
create index if not exists audit_logs_actor_id_idx
  on public.audit_logs (actor_id);

-- The composite FK is ordered (category_id, game_id); game_id also has its own FK.
create index if not exists listings_category_game_idx
  on public.listings (category_id, game_id);
create index if not exists listings_game_id_idx
  on public.listings (game_id);

create index if not exists order_messages_sender_id_idx
  on public.order_messages (sender_id);
create index if not exists orders_listing_id_idx
  on public.orders (listing_id);
create index if not exists payments_order_id_idx
  on public.payments (order_id);
create index if not exists reviews_buyer_id_idx
  on public.reviews (buyer_id);
create index if not exists reviews_seller_id_idx
  on public.reviews (seller_id);
