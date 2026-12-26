-- Allow subtitle metadata to be saved before a download URL is available.
-- Public pages only render subtitle entries that have a valid URL.
ALTER TABLE media_links ALTER COLUMN url DROP NOT NULL;
