-- Create the product-images bucket if it doesn't exist
insert into storage.buckets (id, name, public) 
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Remove any old policies on this bucket to avoid duplicates
drop policy if exists "Public Access" on storage.objects;
drop policy if exists "Anon Access" on storage.objects;
drop policy if exists "Allow Public Uploads" on storage.objects;
drop policy if exists "Allow Public Deletes" on storage.objects;

-- Create policies to allow anyone to upload, read, and delete images
create policy "Allow Public Uploads"
on storage.objects for insert
with check ( bucket_id = 'product-images' );

create policy "Allow Public Viewing"
on storage.objects for select
using ( bucket_id = 'product-images' );

create policy "Allow Public Deletes"
on storage.objects for delete
using ( bucket_id = 'product-images' );

create policy "Allow Public Updates"
on storage.objects for update
using ( bucket_id = 'product-images' );
