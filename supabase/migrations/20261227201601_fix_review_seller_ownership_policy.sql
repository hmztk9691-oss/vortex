drop policy if exists reviews_insert_completed_order on public.reviews;
create policy reviews_insert_completed_order on public.reviews for insert to authenticated
with check (
 buyer_id=(select auth.uid()) and exists (
  select 1 from public.orders o where o.id=reviews.order_id
  and o.buyer_id=(select auth.uid()) and o.seller_id=reviews.seller_id and o.status='COMPLETED'
 )
);