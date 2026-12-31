-- Członkostwo właściciela zmienia tylko właściciel (tak jak w memberships_delete_leadership).
ALTER POLICY "memberships_update_leadership"
  ON public.club_memberships
  USING (
    public.actor_is_owner(club_id)
    OR (
      public.user_has_club_role(club_id, ARRAY['president', 'sports_director']::public.club_role[])
      AND role <> 'owner'
    )
  );

-- Kolory strony klubu wyłącznie w formacie #RRGGBB.
ALTER TABLE public.website_settings
  DROP CONSTRAINT IF EXISTS website_settings_colors_hex;

ALTER TABLE public.website_settings
  ADD CONSTRAINT website_settings_colors_hex CHECK (
    primary_color ~ '^#[0-9a-fA-F]{6}$'
    AND secondary_color ~ '^#[0-9a-fA-F]{6}$'
    AND accent_color ~ '^#[0-9a-fA-F]{6}$'
  );
